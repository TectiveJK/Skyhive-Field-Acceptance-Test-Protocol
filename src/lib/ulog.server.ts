import { promises as fs } from "fs"
import os from "os"
import path from "path"
import { Client } from "ssh2"
import {
  HIVE_SSH_USER,
  isAllowedHiveSshHost,
} from "./hive-debian"
import { HiveInstallError } from "./hive-install.server"
import { ULOG_MAX_BYTES, ulogFileName } from "./ulog"

export interface UlogEntry {
  id: string
  name: string
  source: "hive" | "gcs"
  path: string
  size: number
  mtime: string
}

const FIND_ULOG =
  'find /home/tective /data /opt /var/log /logs -type f \\( -iname "*.ulg" -o -iname "*.ulog" \\) 2>/dev/null | head -n 40'

export async function listUlogs(options: {
  hosts: string[]
  password: string
}): Promise<UlogEntry[]> {
  const local = await listLocalUlogs()
  let hive: UlogEntry[] = []
  try {
    hive = await listHiveUlogs(options)
  } catch (error) {
    if (local.length === 0) throw error
  }
  return [...hive, ...local].sort((a, b) => b.mtime.localeCompare(a.mtime))
}

export async function readUlog(options: {
  hosts: string[]
  password: string
  source: "hive" | "gcs"
  path: string
}): Promise<{ name: string; bytes: Buffer }> {
  if (options.source === "gcs") {
    const local = await listLocalUlogs()
    const match = local.find((item) => item.path === options.path)
    if (!match) {
      throw new HiveInstallError("That ULog is not in the GCS log folders on this computer.")
    }
    const bytes = await fs.readFile(match.path)
    if (bytes.byteLength > ULOG_MAX_BYTES) {
      throw new HiveInstallError("ULog is larger than 80 MB.")
    }
    return { name: match.name, bytes }
  }

  const hive = await listHiveUlogs(options)
  const match = hive.find((item) => item.path === options.path)
  if (!match) {
    throw new HiveInstallError("That ULog is not on this hive.")
  }
  const bytes = await sftpGet(options.hosts, options.password, match.path)
  return { name: match.name, bytes }
}

async function listLocalUlogs(): Promise<UlogEntry[]> {
  const home = os.homedir()
  const roots = [
    path.join(home, "Documents", "QGroundControl", "Logs"),
    path.join(home, "Documents", "QGroundControl", "Telemetry"),
    path.join(home, "Documents", "SkyCommand"),
    path.join(home, "Downloads"),
  ]
  const found: UlogEntry[] = []
  for (const root of roots) {
    const files = await walkUlogs(root, 0)
    found.push(...files)
  }
  return found
}

async function walkUlogs(dir: string, depth: number): Promise<UlogEntry[]> {
  if (depth > 3) return []
  let entries
  try {
    entries = await fs.readdir(dir, { withFileTypes: true })
  } catch {
    return []
  }
  const files: UlogEntry[] = []
  for (const entry of entries) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      files.push(...(await walkUlogs(full, depth + 1)))
      continue
    }
    const name = ulogFileName(entry.name)
    if (!name) continue
    try {
      const stat = await fs.stat(full)
      if (stat.size <= 0 || stat.size > ULOG_MAX_BYTES) continue
      files.push({
        id: `gcs:${full}`,
        name,
        source: "gcs",
        path: full,
        size: stat.size,
        mtime: stat.mtime.toISOString(),
      })
    } catch {
      continue
    }
  }
  return files
}

async function listHiveUlogs(options: {
  hosts: string[]
  password: string
}): Promise<UlogEntry[]> {
  const hosts = uniqueHosts(options.hosts)
  if (hosts.length === 0 || !options.password) return []
  let lastError: Error | null = null
  for (const host of hosts) {
    try {
      const conn = await connectSsh(host, options.password)
      try {
        const result = await execQuiet(conn, FIND_ULOG)
        return parseFind(result.stdout)
      } finally {
        conn.end()
      }
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error))
    }
  }
  if (lastError) throw lastError
  return []
}

async function sftpGet(hosts: string[], password: string, remotePath: string): Promise<Buffer> {
  const allowed = uniqueHosts(hosts)
  let lastError: Error | null = null
  for (const host of allowed) {
    try {
      const conn = await connectSsh(host, password)
      try {
        return await sftpRead(conn, remotePath)
      } finally {
        conn.end()
      }
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error))
    }
  }
  throw lastError ?? new HiveInstallError("Could not copy the ULog from the hive.")
}

function parseFind(stdout: string): UlogEntry[] {
  const files: UlogEntry[] = []
  for (const line of stdout.split(/\r?\n/)) {
    const remote = line.trim()
    if (!remote.startsWith("/") || remote.includes("..")) continue
    const name = ulogFileName(remote)
    if (!name) continue
    files.push({
      id: `hive:${remote}`,
      name,
      source: "hive",
      path: remote,
      size: 0,
      mtime: "",
    })
  }
  return files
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

function execQuiet(
  conn: Client,
  command: string
): Promise<{ code: number; stdout: string; stderr: string }> {
  return new Promise((resolve, reject) => {
    conn.exec(command, (error, stream) => {
      if (error || !stream) {
        reject(new HiveInstallError(error?.message || "Could not list ULogs on the hive"))
        return
      }
      let stdout = ""
      let stderr = ""
      stream.on("data", (chunk: Buffer) => {
        stdout += chunk.toString("utf8")
      })
      stream.stderr.on("data", (chunk: Buffer) => {
        stderr += chunk.toString("utf8")
      })
      stream.on("close", (code: number | null) => {
        resolve({ code: code ?? 0, stdout, stderr })
      })
      stream.on("error", (streamError: Error) => reject(streamError))
    })
  })
}

function sftpRead(conn: Client, remotePath: string): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    conn.sftp((error, sftp) => {
      if (error || !sftp) {
        reject(new HiveInstallError(error?.message || "SFTP is not available on this hive"))
        return
      }
      sftp.stat(remotePath, (statError, stat) => {
        if (statError || !stat) {
          reject(new HiveInstallError("Could not read that ULog on the hive."))
          return
        }
        if (stat.size > ULOG_MAX_BYTES) {
          reject(new HiveInstallError("ULog is larger than 80 MB."))
          return
        }
        const chunks: Buffer[] = []
        const stream = sftp.createReadStream(remotePath)
        stream.on("data", (chunk: Buffer) => chunks.push(chunk))
        stream.on("error", (readError: Error) =>
          reject(new HiveInstallError(readError.message))
        )
        stream.on("close", () => resolve(Buffer.concat(chunks)))
      })
    })
  })
}
