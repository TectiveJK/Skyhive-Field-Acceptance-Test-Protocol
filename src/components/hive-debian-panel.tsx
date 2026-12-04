"use client"

import { useMemo, useRef, useState } from "react"
import { Check, Copy, Download, LoaderCircle, Package, Upload } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { HiveIpDirectory } from "@/components/hive-ip-directory"
import {
  HIVE_DEB_LOCAL_DIR,
  HIVE_DEB_MAX_BYTES,
  hiveDebFileName,
  hiveSshHost,
  hiveUpdateCommands,
  hiveUpdateScript,
  hiveUpdateScriptFileName,
} from "@/lib/hive-debian"
import {
  hiveMdnsHost,
  suggestedHiveEntry,
  type HiveDirectoryEntry,
} from "@/lib/hive-directory"
import type { Session } from "@/lib/types"

export function HiveDebianPanel({
  session,
  onChange,
}: {
  session: Session
  onChange: (session: Session) => boolean
}) {
  const fileRef = useRef<HTMLInputElement>(null)
  const [debFile, setDebFile] = useState<File | null>(null)
  const [password, setPassword] = useState("")
  const [reboot, setReboot] = useState(true)
  const [copied, setCopied] = useState(false)
  const [installing, setInstalling] = useState(false)
  const [log, setLog] = useState<string[]>([])
  const [actionError, setActionError] = useState<string | null>(null)
  const suggested = suggestedHiveEntry(session.hiveSerial, session.hiveIp)
  const suggestedHost = suggested ? hiveMdnsHost(suggested.name) : ""
  const hostValue = session.hiveHost.trim() || suggestedHost
  const deb = hiveDebFileName(debFile?.name ?? session.hiveDebPackage)
  const host = hiveSshHost(hostValue)
  const commands = useMemo(
    () => (deb && host ? hiveUpdateCommands(deb, host) : null),
    [deb, host]
  )

  function patch(next: Partial<Session>) {
    setActionError(null)
    setCopied(false)
    onChange({ ...session, ...next })
  }

  function pickHive(entry: HiveDirectoryEntry) {
    patch({
      hiveIp: entry.boardcom,
      hiveHost: hiveMdnsHost(entry.name),
    })
  }

  function chooseDeb(file: File | undefined) {
    if (!file) return
    const name = hiveDebFileName(file.name)
    if (!name) {
      setDebFile(null)
      setActionError(
        "Use a hive debian file such as hive_0.1.0-b4+26ccd98_amd64.deb"
      )
      return
    }
    if (file.size <= 0 || file.size > HIVE_DEB_MAX_BYTES) {
      setDebFile(null)
      setActionError("Debian file must be a hive package under 120 MB.")
      return
    }
    setDebFile(file)
    setLog([])
    patch({ hiveDebPackage: name, hiveDebUpdatedAt: null })
    if (fileRef.current) fileRef.current.value = ""
  }

  function rememberUpdate(debName: string, hostName: string) {
    const now = new Date().toISOString()
    const result = session.tests["COM-01"]
    onChange({
      ...session,
      hiveDebPackage: debName,
      hiveHost: hostName,
      hiveDebUpdatedAt: now,
      tests: {
        ...session.tests,
        "COM-01": {
          ...result,
          evidence: result?.evidence.trim() || debName,
        },
      },
    })
  }

  async function copyCommands() {
    if (!deb || !host || !commands) {
      if (hiveDebFileName(session.hiveDebPackage)) {
        setActionError(missingReason(deb, host, hostValue, session.hiveDebPackage))
      }
      return
    }
    try {
      await navigator.clipboard.writeText(commands.join("\n"))
      setCopied(true)
      setActionError(null)
      rememberUpdate(deb, host)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      setActionError("Could not copy. Select the commands and copy them yourself.")
    }
  }

  function downloadScript() {
    if (!deb || !host || !commands) {
      if (hiveDebFileName(session.hiveDebPackage)) {
        setActionError(missingReason(deb, host, hostValue, session.hiveDebPackage))
      }
      return
    }
    const blob = new Blob([hiveUpdateScript(deb, host)], {
      type: "text/x-shellscript",
    })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement("a")
    anchor.href = url
    anchor.download = hiveUpdateScriptFileName(deb)
    document.body.appendChild(anchor)
    anchor.click()
    anchor.remove()
    window.setTimeout(() => URL.revokeObjectURL(url), 1_000)
    setActionError(null)
    rememberUpdate(deb, host)
  }

  async function installOnHive() {
    if (!deb || !host) {
      setActionError(missingReason(deb, host, hostValue, session.hiveDebPackage))
      return
    }
    if (!debFile || !password.trim()) {
      const missing: string[] = []
      if (!debFile) missing.push("Choose the .deb file so this app can copy it to the hive")
      if (!password.trim()) missing.push("Enter the tective SSH password")
      setActionError(`${missing.join(". ")}.`)
      return
    }

    const packageFile = debFile
    setInstalling(true)
    setActionError(null)
    setLog([])

    const form = new FormData()
    form.set("file", packageFile, deb)
    form.set("filename", deb)
    form.set("host", host)
    form.set("ip", session.hiveIp.trim() || suggested?.boardcom || "")
    form.set("password", password)
    form.set("reboot", reboot ? "1" : "0")

    try {
      const response = await fetch("/api/hive-install", {
        method: "POST",
        body: form,
      })
      const type = response.headers.get("content-type") || ""
      if (!type.includes("ndjson")) {
        const payload = (await response.json().catch(() => null)) as {
          error?: string
        } | null
        setActionError(
          payload?.error ||
            "Install could not start. Use this app on the GCS laptop while it is on the hive LAN."
        )
        return
      }

      const reader = response.body?.getReader()
      if (!reader) {
        setActionError("No install log from the hive.")
        return
      }
      const decoder = new TextDecoder()
      let buffer = ""
      let sawError: string | null = null
      let doneHost: string | null = null
      while (true) {
        const { value, done } = await reader.read()
        if (done) break
        buffer += decoder.decode(value, { stream: true })
        const lines = buffer.split("\n")
        buffer = lines.pop() ?? ""
        for (const line of lines) {
          if (!line.trim()) continue
          try {
            const event = JSON.parse(line) as {
              line?: string
              error?: string
              done?: string
            }
            if (event.line) setLog((current) => [...current, event.line!])
            if (event.error) sawError = event.error
            if (event.done) doneHost = event.done
          } catch {
            setLog((current) => [...current, line])
          }
        }
      }
      if (sawError) {
        setActionError(sawError)
        return
      }
      if (doneHost) {
        rememberUpdate(deb, doneHost)
        setPassword("")
      } else if (!response.ok) {
        setActionError("Install failed.")
      }
    } catch {
      setActionError(
        "Could not reach the install service. Open this app on the GCS laptop on the hive LAN."
      )
    } finally {
      setInstalling(false)
    }
  }

  return (
    <section className="space-y-4">
      <div className="rounded-3xl bg-navy p-5 text-white shadow-sm">
        <p className="text-xs font-semibold tracking-[0.18em] text-white/55 uppercase">
          Update hive software
        </p>
        <p className="mt-2 font-heading text-2xl font-semibold">
          {deb || "No debian file yet"}
        </p>
        <p className="mt-2 text-sm text-white/70">
          Choose the hive debian, enter the tective password, tap Install on hive.
          This app copies the file to /home/tective/deploy and runs apt install —
          no terminal. The GCS laptop must be on the hive LAN. The live website
          cannot SSH to the hive.
        </p>
        <label className="mt-4 grid gap-1.5">
          <span className="text-sm text-white/80">Hive debian file</span>
          <Input
            className="h-12 border-white/20 bg-white font-mono text-navy"
            value={session.hiveDebPackage}
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            placeholder="e.g. hive_0.1.0-b4+26ccd98_amd64.deb"
            onChange={(event) => {
              setDebFile(null)
              patch({
                hiveDebPackage: event.target.value,
                hiveDebUpdatedAt: null,
              })
            }}
          />
        </label>
        <input
          ref={fileRef}
          type="file"
          accept=".deb,application/vnd.debian.binary-package"
          className="sr-only"
          onChange={(event) => chooseDeb(event.target.files?.[0])}
        />
        <Button
          type="button"
          variant="outline"
          className="mt-3 h-12 w-full rounded-2xl border-white/30 bg-white/10 text-base text-white hover:bg-white/20"
          onClick={() => fileRef.current?.click()}
        >
          <Package className="size-5" />
          {debFile ? `Chosen: ${debFile.name}` : "Choose .deb file"}
        </Button>
        {session.hiveDebPackage.trim() && !deb ? (
          <p className="mt-2 text-sm text-blocked-soft">
            Filename must look like hive_0.1.0-b4+26ccd98_amd64.deb
          </p>
        ) : null}
        <label className="mt-4 grid gap-1.5">
          <span className="text-sm text-white/80">Hive host</span>
          <Input
            className="h-12 border-white/20 bg-white font-mono text-navy"
            value={session.hiveHost || suggestedHost}
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            placeholder={suggestedHost || "skyhive-sf-004.local"}
            onChange={(event) => patch({ hiveHost: event.target.value })}
          />
        </label>
        {!session.hiveHost.trim() && suggestedHost ? (
          <p className="mt-2 text-xs text-white/60">
            Using {suggestedHost} from the hive directory. Pick a row below to
            change it.
          </p>
        ) : null}
        <label className="mt-4 grid gap-1.5">
          <span className="text-sm text-white/80">Hive password</span>
          <Input
            className="h-12 border-white/20 bg-white text-navy"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => {
              setActionError(null)
              setPassword(event.target.value)
            }}
            placeholder="tective SSH password"
          />
        </label>
        <label className="mt-3 flex items-center gap-2 text-sm text-white/80">
          <input
            type="checkbox"
            className="size-4 accent-white"
            checked={reboot}
            onChange={(event) => setReboot(event.target.checked)}
          />
          Reboot the hive after install
        </label>
        <Button
          type="button"
          className="mt-4 h-14 w-full rounded-2xl bg-white text-base text-navy hover:bg-white/90"
          disabled={installing}
          onClick={() => void installOnHive()}
        >
          {installing ? (
            <LoaderCircle className="size-5 animate-spin" />
          ) : (
            <Upload className="size-5" />
          )}
          {installing ? "Installing on hive…" : "Install on hive"}
        </Button>
        {log.length > 0 ? (
          <div className="mt-4 max-h-64 overflow-auto rounded-2xl bg-black/30 p-4 font-mono text-[12px] leading-relaxed text-white/90">
            {log.map((line, index) => (
              <div key={`${index}-${line.slice(0, 24)}`} className="whitespace-pre-wrap break-all">
                {line}
              </div>
            ))}
          </div>
        ) : commands ? (
          <div className="mt-4 overflow-x-auto rounded-2xl bg-black/30 p-4 font-mono text-[12px] leading-relaxed text-white/90">
            {commands.map((line, index) => (
              <div key={line} className="whitespace-nowrap">
                <span className="select-none text-white/40">
                  {index === 0 || index === 1 ? "$ " : "  "}
                </span>
                {line}
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-4 rounded-2xl bg-black/25 px-4 py-3 text-sm text-white/70">
            Choose the debian file and pick the hive. Install runs{" "}
            scp {HIVE_DEB_LOCAL_DIR}/hive_….deb then sudo apt install on the hive.
          </p>
        )}
        {actionError ? (
          <p className="mt-3 text-sm text-blocked-soft">{actionError}</p>
        ) : session.hiveDebUpdatedAt ? (
          <p className="mt-3 text-xs text-white/60">
            Recorded {deb} for this unit.
          </p>
        ) : null}
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <Button
            type="button"
            variant="outline"
            className="h-12 rounded-2xl border-white/30 bg-white/10 text-sm text-white hover:bg-white/20"
            onClick={() => void copyCommands()}
          >
            {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
            {copied ? "Copied" : "Copy commands"}
          </Button>
          <Button
            type="button"
            variant="outline"
            className="h-12 rounded-2xl border-white/30 bg-white/10 text-sm text-white hover:bg-white/20"
            onClick={downloadScript}
          >
            <Download className="size-4" />
            Download update script
          </Button>
        </div>
      </div>

      <HiveIpDirectory
        serial={session.hiveSerial}
        selectedIp={session.hiveIp}
        description="Tap a hive to set the SSH host (skyhive-sf-004.local) used for the install."
        onPick={pickHive}
      />
    </section>
  )
}

function missingReason(
  deb: string | null,
  host: string | null,
  hostValue: string,
  rawDeb: string
): string {
  if (!hiveDebFileName(rawDeb)) {
    return "Put a hive debian filename in the field, for example hive_0.1.0-b4+26ccd98_amd64.deb"
  }
  if (!deb) {
    return "Put a hive debian filename in the field, for example hive_0.1.0-b4+26ccd98_amd64.deb"
  }
  if (!hostValue.trim()) {
    return "Pick a hive from the directory, or type the host (skyhive-sf-004.local)"
  }
  if (!host) {
    return "Hive host looks wrong. Use a name like skyhive-sf-004.local"
  }
  return "Enter the debian file and the hive host first"
}
