"use client"

import { Input } from "@/components/ui/input"
import { StatusChip } from "@/components/status-chip"
import { emptyReflyChecks, REFLY_CHECKS } from "@/lib/standard-inspection"
import type { DroneSlot, ResultStatus, Session } from "@/lib/types"

export function ReflyInspectionGrid({
  session,
  onChange,
}: {
  session: Session
  onChange: (session: Session) => void
}) {
  const checks = session.reflyChecks ?? emptyReflyChecks()

  function setSerial(droneId: string, serial: string) {
    const drones = session.drones.map((drone) =>
      drone.id === droneId ? { ...drone, serial } : drone
    )
    onChange({ ...session, drones })
  }

  function setCheck(droneId: string, checkId: string, status: ResultStatus | null) {
    const nextChecks = {
      ...checks,
      [droneId]: { ...checks[droneId], [checkId]: status },
    }
    onChange({ ...session, reflyChecks: nextChecks })
  }

  return (
    <section className="rounded-3xl bg-white p-4 shadow-sm ring-1 ring-navy/10 sm:p-5">
      <h2 className="font-heading text-lg font-semibold text-navy">
        ReFly drone inspection
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Columns 1–5. Enter each ReFly serial. Tap a cell to cycle Open → Pass → Fail → Blocked.
      </p>
      <div className="-mx-4 mt-4 overflow-x-auto px-4">
        <table className="w-max min-w-full border-separate border-spacing-0 text-left">
          <thead>
            <tr>
              <th className="sticky left-0 z-10 bg-white py-2 pr-3 text-xs font-semibold tracking-wide text-navy/50 uppercase">
                Step
              </th>
              {session.drones.map((drone, index) => (
                <th key={drone.id} className="px-1 pb-2 text-center">
                  <p className="font-heading text-sm font-semibold text-navy">{index + 1}</p>
                  <Input
                    className="mt-1 h-10 w-20 text-xs sm:w-24"
                    value={drone.serial}
                    placeholder="ReFly serial"
                    onChange={(event) => setSerial(drone.id, event.target.value)}
                  />
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {REFLY_CHECKS.map((check) => (
              <tr key={check.id} className="align-top">
                <th className="sticky left-0 z-10 max-w-[11rem] bg-white py-2 pr-3 text-left text-xs font-medium text-navy sm:max-w-[16rem] sm:text-sm">
                  <span className="font-mono text-[11px] text-navy/60">{check.id}</span>
                  <span className="mt-0.5 block leading-snug">{check.title}</span>
                </th>
                {session.drones.map((drone) => {
                  const status = checks[drone.id]?.[check.id] ?? null
                  return (
                    <td key={drone.id} className="px-1 py-1">
                      <button
                        type="button"
                        className="flex h-14 w-20 touch-manipulation items-center justify-center rounded-xl bg-paper sm:w-24"
                        onClick={() => {
                          const order: (ResultStatus | null)[] = [
                            null,
                            "pass",
                            "fail",
                            "blocked",
                          ]
                          const nextStatus =
                            order[(order.indexOf(status) + 1) % order.length] ?? null
                          setCheck(drone.id, check.id, nextStatus)
                        }}
                      >
                        <StatusChip status={status} />
                      </button>
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}

export function dronePassedRefly(drone: DroneSlot, checks: Session["reflyChecks"]) {
  const row = checks[drone.id] ?? {}
  return (
    drone.serial.trim().length > 0 &&
    REFLY_CHECKS.every((check) => row[check.id] === "pass")
  )
}
