"use client"

import { useEffect, useMemo, useState } from "react"
import { Input } from "@/components/ui/input"
import {
  HIVE_FAMILIES,
  entryMatchesSerial,
  familyFromSerial,
  filterHiveDirectory,
  type HiveDirectoryEntry,
  type HiveFamily,
} from "@/lib/hive-directory"

export function HiveIpDirectory({
  serial,
  selectedIp,
  onPick,
  description = "Boardcom address for each SkyHive, from Networking Convention Overview. Tap a row to fill Hive IP, then open the hive UI.",
}: {
  serial: string
  selectedIp: string
  onPick: (entry: HiveDirectoryEntry) => void
  description?: string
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
      <h2 className="font-heading text-lg font-semibold text-navy">Hive IP directory</h2>
      <p className="mt-1 text-sm text-muted-foreground">{description}</p>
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
        placeholder="Search hive name or IP"
      />
      {rows.length === 0 ? (
        <p className="mt-4 text-sm text-muted-foreground">No hives match that search.</p>
      ) : (
        <ul className="mt-3 divide-y divide-navy/10">
          {rows.map((entry) => {
            const active = selectedIp.trim() === entry.boardcom
            const hinted = entryMatchesSerial(entry, serial)
            return (
              <li key={`${entry.family}-${entry.name}`}>
                <button
                  type="button"
                  onClick={() => onPick(entry)}
                  className={`flex w-full min-h-16 touch-manipulation items-center justify-between gap-3 px-1 py-3 text-left ${
                    active ? "rounded-xl bg-pass-soft px-3" : hinted ? "rounded-xl bg-paper px-3" : ""
                  }`}
                >
                  <span className="min-w-0">
                    <span className="block font-medium text-navy">{entry.name}</span>
                    <span className="block text-xs text-muted-foreground">
                      Spoiler {entry.spoiler || "—"} · Silvus {entry.silvus || "—"}
                      {entry.genset ? ` · Genset ${entry.genset}` : ""}
                    </span>
                  </span>
                  <span className="shrink-0 font-mono text-sm font-semibold text-navy">
                    {entry.boardcom}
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
