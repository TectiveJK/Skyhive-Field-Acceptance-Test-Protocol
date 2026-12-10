export interface WeatherSnapshot {
  place: string
  temperatureC: number
  conditions: string
  weatherCode: number
  windSpeedMs: number
  windGustsMs: number
  windDirectionDeg: number
  windCompass: string
  sunrise: string
  sunset: string
  timezone: string
}

const COMPASS = [
  "N",
  "NNE",
  "NE",
  "ENE",
  "E",
  "ESE",
  "SE",
  "SSE",
  "S",
  "SSW",
  "SW",
  "WSW",
  "W",
  "WNW",
  "NW",
  "NNW",
] as const

export function compassFromDegrees(degrees: number): string {
  const index = Math.round((((degrees % 360) + 360) % 360) / 22.5) % 16
  return COMPASS[index]
}

export function conditionsFromCode(code: number): string {
  if (code === 0) return "Clear"
  if (code === 1) return "Mainly clear"
  if (code === 2) return "Partly cloudy"
  if (code === 3) return "Overcast"
  if (code === 45 || code === 48) return "Fog"
  if (code >= 51 && code <= 55) return "Drizzle"
  if (code === 56 || code === 57) return "Freezing drizzle"
  if (code >= 61 && code <= 65) return "Rain"
  if (code === 66 || code === 67) return "Freezing rain"
  if (code >= 71 && code <= 77) return "Snow"
  if (code >= 80 && code <= 82) return "Rain showers"
  if (code === 85 || code === 86) return "Snow showers"
  if (code === 95) return "Thunderstorm"
  if (code === 96 || code === 99) return "Thunderstorm with hail"
  return "Mixed"
}

export function formatClock(iso: string): string {
  const match = iso.match(/T(\d{2}:\d{2})/)
  return match?.[1] ?? "—"
}

export function formatWind(speedMs: number, gustsMs: number, compass: string): string {
  const speed = Math.round(speedMs)
  const gusts = Math.round(gustsMs)
  if (gusts > speed) return `${speed} m/s ${compass}, gust ${gusts} m/s`
  return `${speed} m/s ${compass}`
}
