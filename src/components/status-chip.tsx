import { cn } from "cn"
import type { ResultStatus } from "@/lib/types"

const LABELS: Record<ResultStatus, string> = {
  pass: "Pass",
  fail: "Fail",
  blocked: "Blocked",
  na: "N/A",
}

export function StatusChip({
  status,
  className,
}: {
  status: ResultStatus | null
  className?: string
}) {
  if (!status) {
    return (
      <span
        className={cn(
          "inline-flex h-7 items-center rounded-full bg-pending-soft px-2.5 text-xs font-semibold tracking-wide text-pending uppercase",
          className
        )}
      >
        Open
      </span>
    )
  }

  return (
    <span
      className={cn(
        "inline-flex h-7 items-center rounded-full px-2.5 text-xs font-semibold tracking-wide uppercase",
        status === "pass" && "bg-pass-soft text-pass",
        status === "fail" && "bg-fail-soft text-fail",
        status === "blocked" && "bg-blocked-soft text-blocked",
        status === "na" && "bg-muted text-muted-foreground",
        className
      )}
    >
      {LABELS[status]}
    </span>
  )
}
