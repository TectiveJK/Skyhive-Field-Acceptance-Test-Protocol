"use client"

import { useRef, useState } from "react"
import { Download, LoaderCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  hiveMdnsHost,
  suggestedHiveEntry,
} from "@/lib/hive-directory"
import { hiveSshHost } from "@/lib/hive-debian"
import { ulogFileName } from "@/lib/ulog"
import type { Session, UlogRecord } from "@/lib/types"

interface ListedUlog {
  id: string
  name: string
  source: "hive" | "gcs"
  path: string
  size: number
  mtime: string
}

export function GnssDeniedPanel({
  session,
  onChange,
}: {
  session: Session
  onChange: (session: Session) => boolean
}) {
  const fileRef = useRef<HTMLInputElement>(null)
  const suggested = suggestedHiveEntry(session.hiveSerial, session.hiveIp)
  const suggestedHost = suggested ? hiveMdnsHost(suggested.name) : ""
  const hostValue = session.hiveHost.trim() || suggestedHost
  const host = hiveSshHost(hostValue)
  const [password, setPassword] = useState("")
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [files, setFiles] = useState<ListedUlog[]>([])
  const pulled = session.gnssUlogs ?? []

  function patch(next: Partial<Session>) {
    setError(null)
    onChange({ ...session, ...next })
  }

  function remember(name: string, source: UlogRecord["source"]) {
    const now = new Date().toISOString()
    const gnssUlogs = [
      { id: crypto.randomUUID(), name, source, capturedAt: now },
      ...pulled.filter((item) => item.name !== name),
    ]
    const result = session.tests["GNSS-01"]
    onChange({
      ...session,
      hiveHost: host || session.hiveHost,
      gnssUlogs,
      tests: {
        ...session.tests,
        "GNSS-01": {
          ...result,
          evidence: result?.evidence.trim() || name,
        },
      },
    })
  }

  async function downloadLog(file: ListedUlog) {
    setBusy(true)
    setError(null)
    try {
      const response = await fetch("/api/ulog", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          action: "download",
          host: host || hostValue,
          ip: session.hiveIp,
          password,
          source: file.source,
          path: file.path,
        }),
      })
      if (!response.ok) {
        const payload = (await response.json()) as { error?: string }
        setError(payload.error || "Could not download that ULog.")
        return
      }
      const blob = await response.blob()
      const url = URL.createObjectURL(blob)
      const anchor = document.createElement("a")
      anchor.href = url
      anchor.download = file.name
      document.body.appendChild(anchor)
      anchor.click()
      anchor.remove()
      window.setTimeout(() => URL.revokeObjectURL(url), 1_000)
      remember(file.name, file.source)
    } catch {
      setError("Could not save that ULog on this device.")
    } finally {
      setBusy(false)
    }
  }

  async function downloadLatest() {
    if (files.length > 0) {
      await downloadLog(files[0])
      return
    }
    setBusy(true)
    setError(null)
    try {
      const response = await fetch("/api/ulog", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          action: "list",
          host: host || hostValue,
          ip: session.hiveIp,
          password,
        }),
      })
      const payload = (await response.json()) as { files?: ListedUlog[]; error?: string }
      if (!response.ok) {
        setError(payload.error || "Could not list ULogs.")
        return
      }
      const next = payload.files ?? []
      setFiles(next)
      if (next.length === 0) {
        setError(
          "No .ulg on this GCS or hive yet. Leave the drone stored. In SkyCommand or QGC, Analyze → Log Download while this vehicle is selected, then tap Download ULog again. Or attach a .ulg from this device."
        )
        return
      }
      await downloadLog(next[0])
    } catch {
      setError("Could not reach the local app. Use npm run dev on the GCS laptop on the hive LAN.")
    } finally {
      setBusy(false)
    }
  }

  function attachLocal(file: File | undefined) {
    if (!file) return
    const name = ulogFileName(file.name)
    if (!name) {
      setError("Use a PX4 ULog (.ulg).")
      if (fileRef.current) fileRef.current.value = ""
      return
    }
    const url = URL.createObjectURL(file)
    const anchor = document.createElement("a")
    anchor.href = url
    anchor.download = name
    document.body.appendChild(anchor)
    anchor.click()
    anchor.remove()
    window.setTimeout(() => URL.revokeObjectURL(url), 1_000)
    remember(name, "device")
    if (fileRef.current) fileRef.current.value = ""
  }

  return (
    <section className="space-y-4">
      <div className="rounded-3xl bg-navy p-5 text-white shadow-sm">
        <p className="text-xs font-semibold tracking-[0.18em] text-white/55 uppercase">
          Airborne · single drone
        </p>
        <h2 className="mt-2 font-heading text-2xl font-semibold">
          GNSS Denied corridor
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-white/75">
          MSN-01 is the GNSS-on corridor. This test is GNSS-denied only. One
          ReFly, a simple corridor, autonomous return and store. Two successful
          flights.
        </p>
      </div>

      <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-navy/10">
        <h2 className="font-heading text-lg font-semibold text-navy">
          Proposed settings
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Use the approved test plan if it differs. Altitude and duration are
          proposed settings, not universal safety limits.
        </p>
        <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-sm sm:grid-cols-4">
          <Param label="Drones" value="1" />
          <Param label="Mission" value="Simple corridor" />
          <Param label="Navigation" value="GNSS Denied" />
          <Param label="Take-off" value="Automated from hive" />
          <Param label="Altitude" value="100 m AGL*" />
          <Param label="Duration" value="About 3–5 min*" />
          <Param label="Landing" value="Autonomous hive" />
          <Param label="Repetitions" value="2 successful flights" />
        </dl>
      </div>

      <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-navy/10">
        <h2 className="font-heading text-lg font-semibold text-navy">
          Download ULog
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-navy/80">
          Leave the drone stored. After landing it stays powered in the hive, so
          you can pull the PX4 ULog without taking it out. Use this on the GCS
          laptop on the hive LAN. The live website cannot reach the hive.
        </p>
        <label className="mt-4 grid gap-1.5">
          <span className="text-sm font-medium text-navy">Hive host</span>
          <Input
            className="h-12"
            value={hostValue}
            onChange={(event) => patch({ hiveHost: event.target.value })}
            placeholder="skyhive-sf-004.local"
          />
        </label>
        <label className="mt-3 grid gap-1.5">
          <span className="text-sm font-medium text-navy">
            tective SSH password (hive copy)
          </span>
          <Input
            className="h-12"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Needed only to copy logs off the hive"
            autoComplete="current-password"
          />
        </label>
        <div className="mt-4 flex flex-col gap-3 sm:flex-row">
          <Button
            className="h-14 flex-1 rounded-2xl text-base"
            disabled={busy}
            onClick={() => void downloadLatest()}
          >
            {busy ? (
              <LoaderCircle className="size-5 animate-spin" />
            ) : (
              <Download className="size-5" />
            )}
            Download ULog
          </Button>
          <Button
            type="button"
            variant="outline"
            className="h-14 flex-1 rounded-2xl text-base"
            disabled={busy}
            onClick={() => fileRef.current?.click()}
          >
            Attach ULog from this device
          </Button>
          <input
            ref={fileRef}
            type="file"
            accept=".ulg,.ulog,application/octet-stream"
            className="hidden"
            onChange={(event) => attachLocal(event.target.files?.[0])}
          />
        </div>
        {error ? (
          <p className="mt-3 rounded-2xl bg-fail-soft px-4 py-3 text-sm text-fail">
            {error}
          </p>
        ) : null}
        {files.length > 0 ? (
          <ul className="mt-4 divide-y divide-navy/10">
            {files.map((file) => (
              <li key={file.id}>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void downloadLog(file)}
                  className="flex min-h-14 w-full touch-manipulation items-center justify-between gap-3 py-3 text-left"
                >
                  <span className="min-w-0">
                    <span className="block font-medium text-navy">{file.name}</span>
                    <span className="block text-xs text-muted-foreground">
                      {file.source === "hive" ? "Hive" : "This GCS"} · tap to save
                    </span>
                  </span>
                  <Download className="size-4 shrink-0 text-navy" />
                </button>
              </li>
            ))}
          </ul>
        ) : null}
        {pulled.length > 0 ? (
          <p className="mt-3 text-sm text-pass">
            Saved on this test: {pulled.map((item) => item.name).join(", ")}
          </p>
        ) : null}
      </div>
    </section>
  )
}

function Param({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs font-semibold tracking-[0.12em] text-navy/50 uppercase">
        {label}
      </dt>
      <dd className="mt-0.5 font-medium text-navy">{value}</dd>
    </div>
  )
}
