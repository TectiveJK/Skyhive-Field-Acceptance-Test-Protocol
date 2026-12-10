"use client"

import { useCallback, useEffect, useState } from "react"
import { CloudSun, Sunrise, Sunset, Wind } from "lucide-react"
import { formatClock, formatWind, type WeatherSnapshot } from "@/lib/weather"

type Status =
  | { kind: "loading" }
  | { kind: "need-location" }
  | { kind: "error"; detail: string }
  | { kind: "ready"; weather: WeatherSnapshot }

function readCoords(): Promise<{ lat: number; lon: number }> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error("This device has no location."))
      return
    }
    navigator.geolocation.getCurrentPosition(
      (position) =>
        resolve({
          lat: position.coords.latitude,
          lon: position.coords.longitude,
        }),
      () => reject(new Error("Location is off.")),
      { enableHighAccuracy: false, maximumAge: 10 * 60 * 1000, timeout: 8000 }
    )
  })
}

export function WeatherStrip({
  place,
  compact = false,
}: {
  place?: string
  compact?: boolean
}) {
  const [status, setStatus] = useState<Status>({ kind: "loading" })
  const [retry, setRetry] = useState(0)

  const load = useCallback(async (generation: { current: number }, mine: number) => {
    const site = place?.trim() ?? ""
    try {
      const params = new URLSearchParams()
      if (site.length >= 3) {
        params.set("q", site)
      } else {
        try {
          const coords = await readCoords()
          params.set("lat", String(coords.lat))
          params.set("lon", String(coords.lon))
        } catch {
          if (generation.current === mine) setStatus({ kind: "need-location" })
          return
        }
      }
      const response = await fetch(`/api/weather?${params.toString()}`)
      const body = (await response.json()) as WeatherSnapshot & { error?: string }
      if (generation.current !== mine) return
      if (!response.ok || body.error) {
        setStatus({ kind: "error", detail: body.error || "Weather unavailable." })
        return
      }
      setStatus({ kind: "ready", weather: body })
    } catch {
      if (generation.current === mine) setStatus({ kind: "error", detail: "Weather unavailable." })
    }
  }, [place])

  useEffect(() => {
    const generation = { current: 0 }
    const run = (showLoading: boolean) => {
      generation.current += 1
      const mine = generation.current
      if (showLoading) setStatus({ kind: "loading" })
      void load(generation, mine)
    }
    const delay = (place?.trim().length ?? 0) >= 3 ? 700 : 0
    const start = window.setTimeout(() => run(true), delay)
    const timer = window.setInterval(() => run(false), 10 * 60 * 1000)
    return () => {
      generation.current += 1
      window.clearTimeout(start)
      window.clearInterval(timer)
    }
  }, [load, place, retry])

  const className = compact
    ? "min-w-0 text-xs leading-tight text-white/80"
    : "min-w-0 text-xs leading-snug text-white/85"

  if (status.kind === "loading") {
    return <p className={className}>Getting weather…</p>
  }
  if (status.kind === "need-location") {
    return (
      <button
        type="button"
        className={`${className} text-left underline-offset-2 hover:underline`}
        onClick={() => setRetry((n) => n + 1)}
      >
        Turn on location for live weather
      </button>
    )
  }
  if (status.kind === "error") {
    return (
      <button
        type="button"
        className={`${className} text-left underline-offset-2 hover:underline`}
        onClick={() => setRetry((n) => n + 1)}
      >
        {status.detail} Retry
      </button>
    )
  }

  const { weather } = status
  const wind = formatWind(weather.windSpeedMs, weather.windGustsMs, weather.windCompass)
  const sunrise = formatClock(weather.sunrise)
  const sunset = formatClock(weather.sunset)
  const temp = `${Math.round(weather.temperatureC)}°C`

  if (compact) {
    return (
      <div className={className} title={weather.place}>
        <p>
          <span className="font-semibold text-white">{temp}</span> {weather.conditions}
          <span className="mx-1.5 text-white/40">·</span>
          {wind}
        </p>
        <p className="mt-0.5 text-white/75">
          Sunrise {sunrise} · Sunset {sunset}
        </p>
      </div>
    )
  }

  return (
    <div className={className} title={weather.place}>
      <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <span className="flex items-center gap-1.5">
          <CloudSun className="size-3.5 shrink-0 text-white/70" />
          <span className="font-heading text-sm font-semibold text-white">{temp}</span>
          <span>{weather.conditions}</span>
        </span>
        <span className="flex items-center gap-1.5">
          <Wind className="size-3.5 shrink-0 text-white/70" />
          {wind}
        </span>
      </p>
      <p className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-white/75">
        <span className="flex items-center gap-1">
          <Sunrise className="size-3.5 shrink-0 text-white/70" />
          Sunrise {sunrise}
        </span>
        <span className="flex items-center gap-1">
          <Sunset className="size-3.5 shrink-0 text-white/70" />
          Sunset {sunset}
        </span>
      </p>
    </div>
  )
}
