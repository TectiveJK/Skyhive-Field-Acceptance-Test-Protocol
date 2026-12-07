"use client"

import { useEffect, useMemo, useState } from "react"
import { BatteryCharging, ExternalLink, PlugZap } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  HIVE_FAMILIES,
  entryMatchesSerial,
  familyFromSerial,
  filterHiveDirectory,
  hiveMdnsHost,
  suggestedHiveEntry,
  type HiveDirectoryEntry,
  type HiveFamily,
} from "@/lib/hive-directory"
import { hiveUiUrl } from "@/lib/hive-ui"
import { emptyRegenSupply } from "@/lib/regen-supply"
import type { Session } from "@/lib/types"

export function RegenPanel({
  session,
  onChange,
}: {
  session: Session
  onChange: (session: Session) => boolean
}) {
  const suggested = suggestedHiveEntry(session.hiveSerial, session.hiveIp)
  const regenIp = session.regenIp.trim() || suggested?.genset || ""
  const url = hiveUiUrl(regenIp)
  const supply = session.regenSupply ?? emptyRegenSupply()
  const [ipError, setIpError] = useState<string | null>(null)

  function patch(next: Partial<Session>) {
    setIpError(null)
    onChange({ ...session, ...next })
  }

  function pickHive(entry: HiveDirectoryEntry) {
    patch({
      hiveIp: entry.boardcom || session.hiveIp,
      hiveHost: hiveMdnsHost(entry.name),
      regenIp: entry.genset,
    })
  }

  function openRegen() {
    if (!url) {
      setIpError("Pick this hive in the ReGen directory, or enter the genset IP.")
      return
    }
    setIpError(null)
    window.open(url, "_blank", "noopener,noreferrer")
  }

  return (
    <section className="space-y-4">
      <div className="rounded-3xl bg-fail-soft p-5 text-sm leading-relaxed text-fail">
        <p className="font-heading text-base font-semibold">
          Generator off during deploy, swap and store
        </p>
        <p className="mt-2">
          SkyCommand does not talk to the generator. Start and stop it from the ReGen
          page. Turn it off before every deployment, battery swap and store.
        </p>
      </div>

      <div className="rounded-3xl bg-navy p-5 text-white shadow-sm">
        <p className="text-xs font-semibold tracking-[0.18em] text-white/55 uppercase">
          ReGen interface
        </p>
        <p className="mt-2 font-heading text-2xl font-semibold">
          {regenIp || "No ReGen IP yet"}
        </p>
        <p className="mt-2 text-sm text-white/70">
          {url
            ? `Open ${url} on the GCS laptop on the hive LAN.`
            : "Open the genset page (http://10.0.2.xxx/) on the GCS laptop on the hive LAN."}{" "}
          Agri hives have no ReGen row — mark this test N/A with a reason.
        </p>
        <label className="mt-4 grid gap-1.5">
          <span className="text-sm text-white/80">ReGen IP</span>
          <Input
            className="h-12 border-white/20 bg-white text-navy"
            value={session.regenIp}
            inputMode="decimal"
            autoCapitalize="off"
            autoCorrect="off"
            placeholder={suggested?.genset || "10.0.2.34"}
            onChange={(event) => patch({ regenIp: event.target.value })}
          />
        </label>
        {ipError ? <p className="mt-2 text-sm text-blocked-soft">{ipError}</p> : null}
        <Button
          type="button"
          className="mt-4 h-14 w-full rounded-2xl bg-white text-base text-navy hover:bg-white/90"
          onClick={openRegen}
        >
          <ExternalLink className="size-5" />
          Open ReGen page
        </Button>
      </div>

      <RegenDirectory
        serial={session.hiveSerial}
        selectedIp={regenIp}
        onPick={pickHive}
      />

      <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-navy/10">
        <h2 className="font-heading text-lg font-semibold text-navy">Cables first</h2>
        <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-relaxed text-navy/90">
          <li>
            ReGen power and Ethernet cables live on the side of the trailer frame.
            Connect both to the hive.
          </li>
          <li>
            Power cable goes in <span className="font-semibold">Genset 48V–56V</span>.
            Press it fully in. A loose connector can short.
          </li>
          <li>
            Ethernet goes in the connector marked{" "}
            <span className="font-semibold">Genset (R)</span>.
          </li>
        </ol>
      </div>

      <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-navy/10">
        <h2 className="font-heading text-lg font-semibold text-navy">
          What the ReGen page does
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Defaults are 56 V and 60 A. Read this before you press anything.
        </p>
        <ul className="mt-3 space-y-3 text-sm leading-relaxed text-navy/90">
          <li>
            <span className="font-semibold">Set limits</span> — sends the voltage and
            current fields to the ReGen. Set 56 V and 60 A first.
          </li>
          <li>
            <span className="font-semibold">Primer</span> — must be on before Auto start
            will start the generator. Turns on the pump from the main tank (you should
            hear it) and the generator ECU. It will not break the ReGen if it is off; it
            just will not start.
          </li>
          <li>
            <span className="font-semibold">Auto start</span> — toggle. First press often
            shows Unknown, then Enabled. With primer on, this starts the generator.
            Press again to stop it (the healthy way).
          </li>
          <li>
            <span className="font-semibold">Aux pump</span> — fills the main tank from an
            external tank. Not the primer pump. Leave it unless you need that fill.
          </li>
          <li>
            Main fuel percent is not linear. It jumps at thresholds.
          </li>
        </ul>
      </div>

      <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-navy/10">
        <h2 className="font-heading text-lg font-semibold text-navy">
          Start and stop
        </h2>
        <p className="mt-3 text-xs font-semibold tracking-[0.16em] text-navy/50 uppercase">
          Turning on
        </p>
        <ol className="mt-2 list-decimal space-y-2 pl-5 text-sm leading-relaxed text-navy/90">
          <li>Voltage 56 V, current 60 A, then Set limits.</li>
          <li>Press Primer. Listen for the pump.</li>
          <li>Press Auto start. The generator should start.</li>
          <li>Check voltage and current look reasonable.</li>
        </ol>
        <p className="mt-4 text-xs font-semibold tracking-[0.16em] text-navy/50 uppercase">
          Turning off
        </p>
        <ol className="mt-2 list-decimal space-y-2 pl-5 text-sm leading-relaxed text-navy/90">
          <li>Press Auto start. It should stop after a few seconds.</li>
          <li>
            If it does not stop, press Primer. That also stops it, but Auto start is
            preferred.
          </li>
        </ol>
      </div>

      <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-navy/10">
        <h2 className="font-heading text-lg font-semibold text-navy">
          Dual-function power supply
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          The trailer-mounted supply must do both. Tick each after you have proven
          it. Acceptance will not close GEN-01 as a pass until both are done.
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={() =>
              patch({
                regenSupply: {
                  ...supply,
                  hivePoweredDirect: true,
                  hivePoweredDirectAt:
                    supply.hivePoweredDirectAt ?? new Date().toISOString(),
                },
              })
            }
            className={`flex min-h-20 touch-manipulation flex-col items-start rounded-2xl px-4 py-3 text-left ring-1 ${
              supply.hivePoweredDirect
                ? "bg-pass-soft text-pass ring-pass/30"
                : "bg-paper text-navy ring-navy/10"
            }`}
          >
            <span className="flex items-center gap-2 font-heading font-semibold">
              <PlugZap className="size-5" />
              Powers the Hive
            </span>
            <span className="mt-1 text-sm opacity-80">
              {supply.hivePoweredDirect
                ? "Proven — trailer supply powers the Hive directly."
                : "Prove the trailer supply powers the Hive directly."}
            </span>
          </button>
          <button
            type="button"
            onClick={() =>
              patch({
                regenSupply: {
                  ...supply,
                  gensetChargedNoDiesel: true,
                  gensetChargedNoDieselAt:
                    supply.gensetChargedNoDieselAt ?? new Date().toISOString(),
                },
              })
            }
            className={`flex min-h-20 touch-manipulation flex-col items-start rounded-2xl px-4 py-3 text-left ring-1 ${
              supply.gensetChargedNoDiesel
                ? "bg-pass-soft text-pass ring-pass/30"
                : "bg-paper text-navy ring-navy/10"
            }`}
          >
            <span className="flex items-center gap-2 font-heading font-semibold">
              <BatteryCharging className="size-5" />
              Charges genset, no diesel
            </span>
            <span className="mt-1 text-sm opacity-80">
              {supply.gensetChargedNoDiesel
                ? "Proven — genset charges without diesel running."
                : "Prove the supply charges the genset with diesel off."}
            </span>
          </button>
        </div>
        <Button
          type="button"
          variant="outline"
          className="mt-3 h-11 rounded-xl"
          onClick={() => patch({ regenSupply: emptyRegenSupply() })}
        >
          Reset both checks
        </Button>
      </div>
    </section>
  )
}

function RegenDirectory({
  serial,
  selectedIp,
  onPick,
}: {
  serial: string
  selectedIp: string
  onPick: (entry: HiveDirectoryEntry) => void
}) {
  const suggestedFamily = familyFromSerial(serial)
  const [family, setFamily] = useState<HiveFamily>(suggestedFamily ?? "Skyfence")
  const [query, setQuery] = useState("")
  const rows = useMemo(() => filterHiveDirectory(family, query), [family, query])

  useEffect(() => {
    if (suggestedFamily) setFamily(suggestedFamily)
  }, [suggestedFamily])

  return (
    <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-navy/10">
      <h2 className="font-heading text-lg font-semibold text-navy">ReGen IP directory</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Genset address from Networking Convention Overview. Tap a row to fill ReGen IP,
        then open the ReGen page.
      </p>
      <div className="mt-3 flex gap-2">
        {HIVE_FAMILIES.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setFamily(item)}
            className={`min-h-11 flex-1 rounded-xl text-sm font-semibold ring-1 ${
              family === item
                ? "bg-navy text-white ring-navy"
                : "bg-paper text-navy ring-navy/10"
            }`}
          >
            {item}
          </button>
        ))}
      </div>
      <Input
        className="mt-3 h-12"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Search hive name or ReGen IP"
      />
      {rows.length === 0 ? (
        <p className="mt-4 text-sm text-muted-foreground">No hives match that search.</p>
      ) : (
        <ul className="mt-3 divide-y divide-navy/10">
          {rows.map((entry) => {
            const active = selectedIp.trim() === entry.genset && Boolean(entry.genset)
            const hinted = entryMatchesSerial(entry, serial)
            return (
              <li key={`${entry.family}-${entry.name}`}>
                <button
                  type="button"
                  onClick={() => onPick(entry)}
                  className={`flex w-full min-h-16 touch-manipulation items-center justify-between gap-3 px-1 py-3 text-left ${
                    active
                      ? "rounded-xl bg-pass-soft px-3"
                      : hinted
                        ? "rounded-xl bg-paper px-3"
                        : ""
                  }`}
                >
                  <span className="min-w-0">
                    <span className="block font-medium text-navy">{entry.name}</span>
                    <span className="block text-xs text-muted-foreground">
                      Boardcom {entry.boardcom || "—"} · Spoiler {entry.spoiler || "—"} ·
                      Silvus {entry.silvus || "—"}
                    </span>
                  </span>
                  <span className="shrink-0 font-mono text-sm font-semibold text-navy">
                    {entry.genset || "No ReGen"}
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
