import {
  compassFromDegrees,
  conditionsFromCode,
  type WeatherSnapshot,
} from "./weather"

const FORECAST = "https://api.open-meteo.com/v1/forecast"
const GEOCODE = "https://geocoding-api.open-meteo.com/v1/search"
const PLACE_NAME = /^[\p{L}\p{N} ,.'()/–-]{3,80}$/u

interface ForecastPayload {
  timezone?: string
  current?: {
    temperature_2m?: number
    weather_code?: number
    wind_speed_10m?: number
    wind_direction_10m?: number
    wind_gusts_10m?: number
  }
  daily?: {
    sunrise?: string[]
    sunset?: string[]
  }
}

interface GeocodePayload {
  results?: { name?: string; country?: string; latitude?: number; longitude?: number }[]
}

export function parseCoordinate(value: string | null, min: number, max: number): number | null {
  if (!value) return null
  const n = Number(value)
  if (!Number.isFinite(n) || n < min || n > max) return null
  return n
}

export function sanitizePlaceQuery(value: string | null): string | null {
  const trimmed = value?.trim() ?? ""
  if (!PLACE_NAME.test(trimmed)) return null
  return trimmed
}

async function readJson<T>(url: string): Promise<T> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 8000)
  try {
    const response = await fetch(url, {
      signal: controller.signal,
      cache: "no-store",
      headers: { accept: "application/json" },
    })
    if (!response.ok) {
      throw new Error(`Weather lookup failed (${response.status})`)
    }
    return (await response.json()) as T
  } finally {
    clearTimeout(timer)
  }
}

export async function geocodePlace(
  query: string
): Promise<{ lat: number; lon: number; label: string } | null> {
  const url = `${GEOCODE}?name=${encodeURIComponent(query)}&count=1&language=en&format=json`
  const payload = await readJson<GeocodePayload>(url)
  const hit = payload.results?.[0]
  if (
    !hit ||
    typeof hit.latitude !== "number" ||
    typeof hit.longitude !== "number" ||
    !hit.name
  ) {
    return null
  }
  const label = hit.country ? `${hit.name}, ${hit.country}` : hit.name
  return { lat: hit.latitude, lon: hit.longitude, label }
}

export async function fetchWeather(
  lat: number,
  lon: number,
  label: string
): Promise<WeatherSnapshot> {
  const params = new URLSearchParams({
    latitude: lat.toFixed(4),
    longitude: lon.toFixed(4),
    current: "temperature_2m,weather_code,wind_speed_10m,wind_direction_10m,wind_gusts_10m",
    daily: "sunrise,sunset",
    timezone: "auto",
    wind_speed_unit: "ms",
    forecast_days: "1",
  })
  const payload = await readJson<ForecastPayload>(`${FORECAST}?${params.toString()}`)
  const current = payload.current
  const sunrise = payload.daily?.sunrise?.[0]
  const sunset = payload.daily?.sunset?.[0]
  if (
    !current ||
    typeof current.temperature_2m !== "number" ||
    typeof current.weather_code !== "number" ||
    typeof current.wind_speed_10m !== "number" ||
    typeof current.wind_direction_10m !== "number" ||
    !sunrise ||
    !sunset
  ) {
    throw new Error("Weather response was incomplete")
  }
  const gusts =
    typeof current.wind_gusts_10m === "number"
      ? current.wind_gusts_10m
      : current.wind_speed_10m
  const timezone = payload.timezone || "Europe/Amsterdam"
  return {
    place: label,
    temperatureC: current.temperature_2m,
    conditions: conditionsFromCode(current.weather_code),
    weatherCode: current.weather_code,
    windSpeedMs: current.wind_speed_10m,
    windGustsMs: gusts,
    windDirectionDeg: current.wind_direction_10m,
    windCompass: compassFromDegrees(current.wind_direction_10m),
    sunrise,
    sunset,
    timezone,
  }
}
