"use client"

import { useState, type ReactNode } from "react"
import { ExternalLink, Power, Shield, Target } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { HiveIpDirectory } from "@/components/hive-ip-directory"
import { hiveMdnsHost, type HiveDirectoryEntry } from "@/lib/hive-directory"
import { emptyHiveUi, hiveUiUrl, HIVE_PARTS, partTone } from "@/lib/hive-ui"
import type { HiveUiState, Session } from "@/lib/types"

export function HiveUiPanel({
  session,
  onChange,
  onOpenTest,
}: {
  session: Session
  onChange: (session: Session) => boolean
  onOpenTest: (testId: string) => void
}) {
  const [ipError, setIpError] = useState<string | null>(null)
  const ui = session.hiveUi ?? emptyHiveUi()
  const url = hiveUiUrl(session.hiveIp)

  function patchUi(next: HiveUiState, passTest?: boolean) {
    const now = new Date().toISOString()
    const tests = { ...session.tests }
    if (passTest) {
      tests["PHY-UI"] = {
        ...tests["PHY-UI"],
        status: "pass",
        completedAt: now,
      }
    } else if (!next.calibrated && session.tests["PHY-UI"]?.status === "pass") {
      tests["PHY-UI"] = {
        ...tests["PHY-UI"],
        status: null,
        completedAt: null,
      }
    }
    onChange({ ...session, hiveUi: next, tests })
  }

  function openHiveUi() {
    if (!url) {
      setIpError("Enter the hive IP first, or pick a Boardcom address from the directory")
      return
    }
    setIpError(null)
    window.open(url, "_blank", "noopener,noreferrer")
  }

  return (
    <section className="space-y-4">
      <div className="rounded-3xl bg-navy p-5 text-white shadow-sm">
        <p className="text-xs font-semibold tracking-[0.18em] text-white/55 uppercase">
          Hive UI
        </p>
        <p className="mt-2 font-heading text-2xl font-semibold">
          {session.hiveIp.trim() || "No IP yet"}
        </p>
        <p className="mt-2 text-sm text-white/70">
          Open the hive on this network. Power on, arm, then calibrate. Mechanical checks wait until every part is green.
        </p>
        <label className="mt-4 grid gap-1.5">
          <span className="text-sm text-white/80">Hive IP</span>
          <Input
            className="h-12 border-white/20 bg-white text-navy"
            value={session.hiveIp}
            inputMode="decimal"
            autoCapitalize="off"
            autoCorrect="off"
            placeholder="10.0.2.31"
            onChange={(event) => {
              setIpError(null)
              onChange({ ...session, hiveIp: event.target.value })
            }}
          />
        </label>
        {ipError ? <p className="mt-2 text-sm text-blocked-soft">{ipError}</p> : null}
        <Button
          type="button"
          className="mt-4 h-14 w-full rounded-2xl bg-white text-base text-navy hover:bg-white/90"
          onClick={openHiveUi}
        >
          <ExternalLink className="size-5" />
          Open hive UI
        </Button>
      </div>

      <HiveIpDirectory
        serial={session.hiveSerial}
        selectedIp={session.hiveIp}
        onPick={(entry: HiveDirectoryEntry) => {
          setIpError(null)
          onChange({
            ...session,
            hiveIp: entry.boardcom,
            hiveHost: hiveMdnsHost(entry.name),
          })
        }}
      />

      <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-navy/10">
        <h2 className="font-heading text-lg font-semibold text-navy">Bring the hive up</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Use these after the matching action in the hive UI. Order is Power on → Arm → Calibrate.
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <StepButton
            icon={<Power className="size-5" />}
            label="Power on"
            done={ui.powered}
            disabled={false}
            onClick={() =>
              patchUi({
                ...ui,
                powered: true,
                poweredAt: ui.poweredAt ?? new Date().toISOString(),
              })
            }
          />
          <StepButton
            icon={<Shield className="size-5" />}
            label="Arm"
            done={ui.armed}
            disabled={!ui.powered}
            onClick={() =>
              patchUi({
                ...ui,
                armed: true,
                armedAt: ui.armedAt ?? new Date().toISOString(),
              })
            }
          />
          <StepButton
            icon={<Target className="size-5" />}
            label="Calibrate"
            done={ui.calibrated}
            disabled={!ui.armed}
            onClick={() =>
              patchUi(
                {
                  ...ui,
                  calibrated: true,
                  calibratedAt: ui.calibratedAt ?? new Date().toISOString(),
                },
                true
              )
            }
          />
        </div>
        <Button
          type="button"
          variant="outline"
          className="mt-3 h-11 rounded-xl"
          onClick={() => patchUi(emptyHiveUi())}
        >
          Reset to off
        </Button>
      </div>

      <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-navy/10">
        <div className="flex items-end justify-between gap-3">
          <div>
            <h2 className="font-heading text-lg font-semibold text-navy">Hive parts</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {ui.calibrated
                ? "Calibrated. Every part is green."
                : ui.armed
                  ? "Armed. Calibrate to bring lift, carousel and hatch green."
                  : ui.powered
                    ? "Powered. Arm, then calibrate."
                    : "Off. Parts stay grey until calibration finishes."}
            </p>
          </div>
          <span
            className={`rounded-full px-3 py-1 text-xs font-semibold ${
              ui.calibrated
                ? "bg-pass-soft text-pass"
                : "bg-pending-soft text-pending"
            }`}
          >
            {ui.calibrated ? "All green" : "Not calibrated"}
          </span>
        </div>
        <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {HIVE_PARTS.map((part) => {
            const tone = partTone(ui.calibrated, ui.powered, ui.armed, part.id)
            return (
              <li
                key={part.id}
                className={`rounded-2xl px-3 py-4 text-center text-sm font-semibold ring-1 transition-colors ${toneClass(tone)}`}
              >
                <span
                  className={`mx-auto mb-2 block size-3 rounded-full ${
                    tone === "green"
                      ? "bg-pass"
                      : tone === "armed" || tone === "powered"
                        ? "bg-blocked"
                        : "bg-navy/25"
                  }`}
                />
                {part.label}
              </li>
            )
          })}
        </ul>
      </div>

      <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-navy/10">
        <h2 className="font-heading text-lg font-semibold text-navy">
          Mechanical checks
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          {ui.calibrated
            ? "Hive is green. Check that lift, carousel and battery hatch move correctly."
            : "These stay closed until the hive is calibrated and all parts are green."}
        </p>
        <div className="mt-4 grid gap-3">
          <MechButton
            disabled={!ui.calibrated}
            title="Doors and hatches"
            detail="Doors and hatches, including the battery hatch"
            onClick={() => onOpenTest("PHY-04")}
          />
          <MechButton
            disabled={!ui.calibrated}
            title="Lift"
            detail="One storage lift through five drone slots"
            onClick={() => onOpenTest("PHY-02")}
          />
          <MechButton
            disabled={!ui.calibrated}
            title="Carousel"
            detail="Fifteen battery positions"
            onClick={() => onOpenTest("PHY-03")}
          />
        </div>
      </div>
    </section>
  )
}

function StepButton({
  icon,
  label,
  done,
  disabled,
  onClick,
}: {
  icon: ReactNode
  label: string
  done: boolean
  disabled: boolean
  onClick: () => void
}) {
  return (
    <Button
      type="button"
      variant={done ? "secondary" : "default"}
      disabled={disabled || done}
      className={`h-16 rounded-2xl text-base ${
        done ? "bg-pass-soft text-pass hover:bg-pass-soft" : ""
      }`}
      onClick={onClick}
    >
      {icon}
      {done ? `${label} · done` : label}
    </Button>
  )
}

function MechButton({
  title,
  detail,
  disabled,
  onClick,
}: {
  title: string
  detail: string
  disabled: boolean
  onClick: () => void
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className="flex min-h-16 touch-manipulation flex-col items-start rounded-2xl bg-paper px-4 py-3 text-left ring-1 ring-navy/10 disabled:opacity-45"
    >
      <span className="font-heading font-semibold text-navy">{title}</span>
      <span className="text-sm text-muted-foreground">{detail}</span>
    </button>
  )
}

function toneClass(tone: "green" | "armed" | "powered" | "off") {
  if (tone === "green") return "bg-pass-soft text-pass ring-pass/30"
  if (tone === "armed" || tone === "powered") return "bg-blocked-soft text-blocked ring-blocked/20"
  return "bg-paper text-navy/45 ring-navy/10"
}
