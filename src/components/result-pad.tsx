"use client"

import { useState } from "react"
import { Ban, CircleSlash, OctagonX, ShieldCheck } from "lucide-react"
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

const OPTIONS: {
  status: ResultStatus
  label: string
  hint: string
  icon: typeof ShieldCheck
}[] = [
  { status: "pass", label: "Pass", hint: "Met expected result", icon: ShieldCheck },
  { status: "fail", label: "Fail", hint: "Did not meet result", icon: OctagonX },
  { status: "blocked", label: "Blocked", hint: "Could not run", icon: Ban },
  { status: "na", label: "N/A", hint: "Approved skip only", icon: CircleSlash },
]

export function ResultPad({
  value,
  onChange,
}: {
  value: ResultStatus | null
  onChange: (status: ResultStatus | null) => void
}) {
  const [pending, setPending] = useState<ResultStatus | null>(null)

  function choose(status: ResultStatus) {
    if (value === status) {
      onChange(null)
      return
    }
    if (status === "fail" || status === "blocked") {
      setPending(status)
      return
    }
    onChange(status)
  }

  return (
    <>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {OPTIONS.map((option) => {
          const selected = value === option.status
          const Icon = option.icon
          return (
            <button
              key={option.status}
              type="button"
              onClick={() => choose(option.status)}
              className={cn(
                "flex min-h-16 touch-manipulation flex-col items-start justify-center rounded-2xl border-2 px-3 py-2 text-left transition-colors",
                option.status === "pass" &&
                  (selected
                    ? "border-pass bg-pass text-white"
                    : "border-pass/30 bg-pass-soft text-pass"),
                option.status === "fail" &&
                  (selected
                    ? "border-fail bg-fail text-white"
                    : "border-fail/30 bg-fail-soft text-fail"),
                option.status === "blocked" &&
                  (selected
                    ? "border-blocked bg-blocked text-white"
                    : "border-blocked/30 bg-blocked-soft text-blocked"),
                option.status === "na" &&
                  (selected
                    ? "border-foreground/40 bg-foreground text-background"
                    : "border-border bg-muted text-muted-foreground")
              )}
            >
              <span className="flex items-center gap-1.5 text-base font-semibold">
                <Icon className="size-4" />
                {option.label}
              </span>
              <span className={cn("text-xs", selected ? "text-white/80" : "opacity-80")}>
                {option.hint}
              </span>
            </button>
          )
        })}
      </div>

      <Dialog open={pending !== null} onOpenChange={(open) => !open && setPending(null)}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>
              Mark this test as {pending === "fail" ? "Fail" : "Blocked"}?
            </DialogTitle>
            <DialogDescription>
              Tap the same result again later to undo. Confirm only if the test really
              failed or could not run.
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
              onClick={() => {
                if (pending) onChange(pending)
                setPending(null)
              }}
            >
              Confirm {pending === "fail" ? "Fail" : "Blocked"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
