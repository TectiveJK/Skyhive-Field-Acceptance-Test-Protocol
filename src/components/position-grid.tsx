"use client"

import { useState } from "react"
import { MoreHorizontal } from "lucide-react"
import { cn } from "cn"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import type { ResultStatus } from "@/lib/types"

const LABELS: Record<Exclude<ResultStatus, "na">, string> = {
  pass: "Pass",
  fail: "Fail",
  blocked: "Blocked",
}

function SlotMark({
  label,
  detail,
  result,
  onChange,
}: {
  label: string
  detail?: string
  result: ResultStatus | null
  onChange: (result: ResultStatus | null) => void
}) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [pending, setPending] = useState<Exclude<ResultStatus, "na"> | null>(null)

  function apply(next: ResultStatus | null) {
    if (next === "fail" || next === "blocked") {
      setMenuOpen(false)
      setPending(next)
      return
    }
    onChange(next)
    setMenuOpen(false)
  }

  function confirmPending() {
    if (!pending) return
    onChange(pending)
    setPending(null)
    setMenuOpen(false)
  }

  function tapSlot() {
    if (result === null) onChange("pass")
    else if (result === "pass") onChange(null)
    else setMenuOpen(true)
  }

  return (
    <>
      <div className="relative">
        <button
          type="button"
          onClick={tapSlot}
          className={cn(
            "flex min-h-20 w-full touch-manipulation flex-col items-center justify-center rounded-2xl border-2 px-1 font-semibold tabular-nums transition-colors",
            result === "pass" && "border-pass bg-pass text-white",
            result === "fail" && "border-fail bg-fail text-white",
            result === "blocked" && "border-blocked bg-blocked text-white",
            result === "na" && "border-border bg-muted text-muted-foreground",
            result === null && "border-border bg-card text-foreground"
          )}
        >
          <span className="text-lg leading-none">{label}</span>
          <span className="mt-1 text-[11px] font-medium uppercase opacity-80">
            {detail ?? (result === null ? "tap pass" : result)}
          </span>
        </button>
        <button
          type="button"
          aria-label={`More options for ${label}`}
          className={cn(
            "absolute top-0.5 right-0.5 flex size-11 items-center justify-center rounded-xl",
            result === "pass" || result === "fail" || result === "blocked"
              ? "text-white/90"
              : "text-navy/60"
          )}
          onClick={(event) => {
            event.stopPropagation()
            setMenuOpen(true)
          }}
        >
          <MoreHorizontal className="size-4" />
        </button>
      </div>

      <Dialog open={menuOpen} onOpenChange={setMenuOpen}>
        <DialogContent className="sm:max-w-sm" showCloseButton>
          <DialogHeader>
            <DialogTitle>{label}</DialogTitle>
            <DialogDescription>
              Tap Pass for the usual mark. Fail and Blocked ask for a second tap so they
              are harder to hit by mistake. Clear undoes the mark.
            </DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-2">
            <Button className="h-12 bg-pass text-white hover:bg-pass/90" onClick={() => apply("pass")}>
              Pass
            </Button>
            <Button className="h-12 bg-fail text-white hover:bg-fail/90" onClick={() => apply("fail")}>
              Fail
            </Button>
            <Button
              className="h-12 bg-blocked text-white hover:bg-blocked/90"
              onClick={() => apply("blocked")}
            >
              Blocked
            </Button>
            <Button variant="outline" className="h-12" onClick={() => apply(null)}>
              Clear
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={pending !== null} onOpenChange={(open) => !open && setPending(null)}>
        <DialogContent className="sm:max-w-sm" showCloseButton>
          <DialogHeader>
            <DialogTitle>
              Mark {label} as {pending ? LABELS[pending] : ""}?
            </DialogTitle>
            <DialogDescription>
              This is not Pass. Confirm only if this slot or drone really failed or could
              not run.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" className="h-11" onClick={() => setPending(null)}>
              Cancel
            </Button>
            <Button
              className={cn(
                "h-11 text-white",
                pending === "fail" ? "bg-fail hover:bg-fail/90" : "bg-blocked hover:bg-blocked/90"
              )}
              onClick={confirmPending}
            >
              Confirm {pending ? LABELS[pending] : ""}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}

export function PositionGrid({
  items,
  onChange,
}: {
  items: { position: number; result: ResultStatus | null }[]
  onChange: (position: number, result: ResultStatus | null) => void
}) {
  return (
    <div
      className={cn(
        "grid gap-2",
        items.length <= 5 ? "grid-cols-5" : "grid-cols-3 sm:grid-cols-5"
      )}
    >
      {items.map((item) => (
        <SlotMark
          key={item.position}
          label={String(item.position)}
          result={item.result}
          onChange={(result) => onChange(item.position, result)}
        />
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
        <SlotMark
          key={drone.id}
          label={drone.id}
          detail={drone.result ?? "tap pass"}
          result={drone.result}
          onChange={(result) => onChange(drone.id, testId, result)}
        />
      ))}
    </div>
  )
}
