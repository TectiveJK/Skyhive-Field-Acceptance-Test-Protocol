"use client"

import { cn } from "cn"
import type { ResultStatus } from "@/lib/types"

export function PositionGrid({
  items,
  onChange,
  compact,
}: {
  items: { position: number; result: ResultStatus | null }[]
  onChange: (position: number, result: ResultStatus | null) => void
  compact?: boolean
}) {
  return (
    <div
      className={cn(
        "grid gap-2",
        items.length <= 5 ? "grid-cols-5" : "grid-cols-5 sm:grid-cols-5"
      )}
    >
      {items.map((item) => (
        <button
          key={item.position}
          type="button"
          onClick={() => {
            const order: (ResultStatus | null)[] = [null, "pass", "fail", "blocked"]
            const index = order.indexOf(item.result)
            onChange(item.position, order[(index + 1) % order.length] ?? null)
          }}
          className={cn(
            "touch-manipulation rounded-xl border-2 font-semibold tabular-nums transition-colors",
            compact ? "min-h-12 text-sm" : "min-h-14 text-base",
            item.result === "pass" && "border-pass bg-pass text-white",
            item.result === "fail" && "border-fail bg-fail text-white",
            item.result === "blocked" && "border-blocked bg-blocked text-white",
            item.result === "na" && "border-border bg-muted text-muted-foreground",
            item.result === null && "border-border bg-card text-foreground"
          )}
        >
          {item.position}
        </button>
      ))}
    </div>
  )
}

export function DroneResultRow({
  drones,
  testId,
  onChange,
}: {
  drones: { id: string; result: ResultStatus | null }[]
  testId: string
  onChange: (droneId: string, testId: string, result: ResultStatus | null) => void
}) {
  return (
    <div className="grid grid-cols-5 gap-2">
      {drones.map((drone) => (
        <button
          key={drone.id}
          type="button"
          onClick={() => {
            const order: (ResultStatus | null)[] = [null, "pass", "fail", "blocked"]
            const index = order.indexOf(drone.result)
            onChange(drone.id, testId, order[(index + 1) % order.length] ?? null)
          }}
          className={cn(
            "flex min-h-16 touch-manipulation flex-col items-center justify-center rounded-xl border-2 font-semibold transition-colors",
            drone.result === "pass" && "border-pass bg-pass text-white",
            drone.result === "fail" && "border-fail bg-fail text-white",
            drone.result === "blocked" && "border-blocked bg-blocked text-white",
            drone.result === "na" && "border-border bg-muted text-muted-foreground",
            drone.result === null && "border-border bg-card text-foreground"
          )}
        >
          <span className="text-base">{drone.id}</span>
          <span className="text-[11px] font-medium uppercase opacity-80">
            {drone.result ?? "open"}
          </span>
        </button>
      ))}
    </div>
  )
}
