"use client"

import { useMemo, useRef, useState } from "react"
import { Check, Copy, Download, Package } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { HiveIpDirectory } from "@/components/hive-ip-directory"
import {
  HIVE_DEB_LOCAL_DIR,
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
  const [copied, setCopied] = useState(false)
  const [actionError, setActionError] = useState<string | null>(null)
  const suggested = suggestedHiveEntry(session.hiveSerial, session.hiveIp)
  const suggestedHost = suggested ? hiveMdnsHost(suggested.name) : ""
  const hostValue = session.hiveHost.trim() || suggestedHost
  const deb = hiveDebFileName(session.hiveDebPackage)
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
      setActionError(
        "Use a hive debian file such as hive_0.1.0-b4+26ccd98_amd64.deb"
      )
      return
    }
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
          Put the hive debian in this field. The app fills the same GCS laptop
          commands: scp to /home/tective/deploy, ssh in, then sudo apt install.
          Run them on the operating computer — this iPad cannot SSH to the hive.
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
            onChange={(event) =>
              patch({
                hiveDebPackage: event.target.value,
                hiveDebUpdatedAt: null,
              })
            }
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
          Choose .deb file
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
        {commands ? (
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
            Enter the debian filename and pick the hive. Commands appear here as
            scp {HIVE_DEB_LOCAL_DIR}/hive_….deb tective@&lt;hive&gt;.local:…
          </p>
        )}
        {actionError ? (
          <p className="mt-3 text-sm text-blocked-soft">{actionError}</p>
        ) : null}
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <Button
            type="button"
            className="h-14 rounded-2xl bg-white text-base text-navy hover:bg-white/90"
            onClick={() => void copyCommands()}
          >
            {copied ? <Check className="size-5" /> : <Copy className="size-5" />}
            {copied ? "Copied" : "Copy commands"}
          </Button>
          <Button
            type="button"
            variant="outline"
            className="h-14 rounded-2xl border-white/30 bg-white/10 text-base text-white hover:bg-white/20"
            onClick={downloadScript}
          >
            <Download className="size-5" />
            Download update script
          </Button>
        </div>
        {session.hiveDebUpdatedAt ? (
          <p className="mt-3 text-xs text-white/60">
            Recorded {deb} for this unit.
          </p>
        ) : null}
      </div>

      <HiveIpDirectory
        serial={session.hiveSerial}
        selectedIp={session.hiveIp}
        description="Tap a hive to set the SSH host (skyhive-sf-004.local) used in the install commands."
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
