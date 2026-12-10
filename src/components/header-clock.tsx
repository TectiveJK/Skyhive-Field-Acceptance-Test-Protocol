"use client"

import { useEffect, useState } from "react"

const ZONE = "Europe/Amsterdam"

function parts(now: Date) {
  const time = new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
    timeZone: ZONE,
  }).format(now)
  const date = new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: ZONE,
  }).format(now)
  return { time, date }
}

export function HeaderClock({ compact = false }: { compact?: boolean }) {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000)
    return () => window.clearInterval(id)
  }, [])

  const { time, date } = parts(now)

  return (
    <div className="min-w-0 shrink-0 text-white" title="Europe/Amsterdam">
      <p
        className={
          compact
            ? "font-heading text-xl leading-none font-semibold tabular-nums tracking-tight sm:text-2xl"
            : "font-heading text-3xl leading-none font-semibold tabular-nums tracking-tight sm:text-4xl"
        }
      >
        {time}
      </p>
      <p
        className={
          compact
            ? "mt-0.5 text-xs font-medium text-white/75"
            : "mt-1 text-sm font-medium text-white/80"
        }
      >
        {date}
      </p>
    </div>
  )
}
