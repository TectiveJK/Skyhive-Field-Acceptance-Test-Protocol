import { Client } from "ssh2"
import {
  HIVE_DEPLOY_DIR,
  HIVE_SSH_USER,
  hiveAptInstallCommand,
  hiveDebFileName,
  hiveRebootCommand,
  isAllowedHiveSshHost,
} from "./hive-debian"

export class HiveInstallError extends Error {
  constructor(message: string) {
    super(message)
    this.name = "HiveInstallError"
  }
}

export async function installHiveDebian(options: {
  hosts: string[]
  password: string
  filename: string
  file: Buffer
  reboot: boolean
  onLine: (line: string) => void
}): Promise<string> {
  const filename = hiveDebFileName(options.filename)
  if (!filename) {
    throw new HiveInstallError(
      "Filename must look like hive_0.1.0-b4+26ccd98_amd64.deb"
    )
  }
  const password = options.password
  if (!password || password.length > 200) {
    throw new HiveInstallError("Enter the tective SSH password for this hive")
  }

  const hosts = uniqueHosts(options.hosts)
  if (hosts.length === 0) {
    throw new HiveInstallError(
      "Pick a hive host such as skyhive-sf-004.local, or a hive LAN IP"
    )
  }

  let lastError: Error | null = null
  for (const host of hosts) {
    options.onLine(`$ scp ${filename} ${HIVE_SSH_USER}@${host}:${HIVE_DEPLOY_DIR}`)
    try {
      const used = await installOnHost({
        host,
        password,
        filename,
        file: options.file,
        reboot: options.reboot,
        onLine: options.onLine,
      })
      return used
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error))
      options.onLine(`Could not finish on ${host}: ${lastError.message}`)
    }
  }
  throw new HiveInstallError(
    lastError?.message ||
      "Could not reach the hive over SSH. Use this app on the GCS laptop while it is on the hive LAN."
  )
}

function uniqueHosts(raw: string[]): string[] {
  const seen = new Set<string>()
  const hosts: string[] = []
  for (const value of raw) {
    if (!isAllowedHiveSshHost(value)) continue
    const host = value.trim().toLowerCase()
    if (seen.has(host)) continue
    seen.add(host)
    hosts.push(host)
  }
  return hosts
}

async function installOnHost(options: {
  host: string
  password: string
  filename: string
  file: Buffer
  reboot: boolean
  onLine: (line: string) => void
}): Promise<string> {
  const conn = await connectSsh(options.host, options.password)
  try {
    options.onLine(`${options.filename}'s password:`)
    await sftpPut(conn, options.file, `${HIVE_DEPLOY_DIR}/${options.filename}`)
    const mb = (options.file.byteLength / (1024 * 1024)).toFixed(1)
    options.onLine(
      `${options.filename.padEnd(40)} 100%  ${mb}MB  copied to ${HIVE_DEPLOY_DIR}`
    )

    options.onLine(`$ ssh ${HIVE_SSH_USER}@${options.host}`)
    options.onLine("$ cd deploy/")
    options.onLine(`$ sudo apt install ./${options.filename}`)
    const apt = await execWithPassword(
      conn,
      hiveAptInstallCommand(options.filename),
      options.password,
      options.onLine
    )
    if (apt.code !== 0) {
      throw new HiveInstallError(
        apt.stderr.trim() || apt.stdout.trim() || `apt install exited ${apt.code}`
      )
    }
    options.onLine("...done.")

    if (options.reboot) {
      options.onLine("$ sudo reboot")
      try {
        await execWithPassword(
          conn,
          hiveRebootCommand(),
          options.password,
          options.onLine
        )
      } catch {
        // The hive drops the SSH session as it reboots.
      }
      options.onLine("Hive is rebooting.")
    }
    return options.host
  } finally {
    conn.end()
  }
}

function connectSsh(host: string, password: string): Promise<Client> {
  return new Promise((resolve, reject) => {
    const conn = new Client()
    let settled = false
    const fail = (error: Error) => {
      if (settled) return
      settled = true
      conn.end()
      reject(error)
    }
    conn.on("ready", () => {
      if (settled) return
      settled = true
      resolve(conn)
    })
    conn.on("keyboard-interactive", (_name, _instructions, _lang, prompts, finish) => {
      finish(prompts.map(() => password))
    })
    conn.on("error", (error) => {
      fail(
        new HiveInstallError(
          `SSH to ${host} failed: ${error.message}. Plug the GCS laptop into the hive LAN and try again.`
        )
      )
    })
    conn.connect({
      host,
      port: 22,
      username: HIVE_SSH_USER,
      password,
      readyTimeout: 12_000,
      tryKeyboard: true,
      hostVerifier: () => true,
    })
  })
}

function sftpPut(conn: Client, file: Buffer, remotePath: string): Promise<void> {
  return new Promise((resolve, reject) => {
    conn.sftp((error, sftp) => {
      if (error || !sftp) {
        reject(new HiveInstallError(error?.message || "SFTP is not available on this hive"))
        return
      }
      sftp.mkdir(HIVE_DEPLOY_DIR, { mode: 0o755 }, () => {
        const stream = sftp.createWriteStream(remotePath, { mode: 0o644 })
        stream.on("close", () => resolve())
        stream.on("error", (writeError: Error) =>
          reject(new HiveInstallError(writeError.message))
        )
        stream.end(file)
      })
    })
  })
}

function execWithPassword(
  conn: Client,
  command: string,
  password: string,
  onLine: (line: string) => void
): Promise<{ code: number; stdout: string; stderr: string }> {
  return new Promise((resolve, reject) => {
    conn.exec(command, { pty: true }, (error, stream) => {
      if (error || !stream) {
        reject(new HiveInstallError(error?.message || "Could not run the install command"))
        return
      }
      let stdout = ""
      let stderr = ""
      let sentPassword = false
      const sendPassword = () => {
        if (sentPassword) return
        sentPassword = true
        stream.write(`${password}\n`)
      }
      stream.on("data", (chunk: Buffer) => {
        const text = chunk.toString("utf8")
        stdout += text
        for (const line of text.split(/\r?\n/)) {
          const trimmed = line.replace(/\u0000/g, "").trimEnd()
          if (!trimmed) continue
          if (/password/i.test(trimmed) && !/incorrect/i.test(trimmed)) {
            sendPassword()
            continue
          }
          onLine(redactPassword(trimmed, password))
        }
      })
      stream.stderr.on("data", (chunk: Buffer) => {
        const text = chunk.toString("utf8")
        stderr += text
        const trimmed = text.trim()
        if (trimmed) onLine(redactPassword(trimmed, password))
      })
      stream.on("close", (code: number | null) => {
        resolve({ code: code ?? 0, stdout, stderr })
      })
      stream.on("error", (streamError: Error) => reject(streamError))
      setTimeout(sendPassword, 250)
    })
  })
}

function redactPassword(line: string, password: string): string {
  if (!password) return line
  return line.split(password).join("••••")
}
