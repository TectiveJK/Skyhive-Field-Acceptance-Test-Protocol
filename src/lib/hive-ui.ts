import type { HiveUiState } from "./types"

export const HIVE_PARTS = [
  { id: "computers", label: "Computers" },
  { id: "pad", label: "Landing pad" },
  { id: "lift", label: "Lift" },
  { id: "carousel", label: "Carousel" },
  { id: "hatch", label: "Battery hatch" },
] as const

export function emptyHiveUi(): HiveUiState {
  return {
    powered: false,
    armed: false,
    calibrated: false,
    poweredAt: null,
    armedAt: null,
    calibratedAt: null,
  }
}

export function hiveUiUrl(raw: string): string | null {
  const trimmed = raw.trim()
  if (!trimmed) return null
  try {
    if (/^https?:\/\//i.test(trimmed)) {
      const url = new URL(trimmed)
      if (url.protocol !== "http:" && url.protocol !== "https:") return null
      if (url.username || url.password) return null
      return url.href
    }
    if (!/^[a-z0-9][a-z0-9.[\]:_-]*$/i.test(trimmed)) return null
    const url = new URL(`http://${trimmed}`)
    if (url.username || url.password) return null
    return url.href
  } catch {
    return null
  }
}

export function partTone(
  calibrated: boolean,
  powered: boolean,
  armed: boolean,
  partId: (typeof HIVE_PARTS)[number]["id"]
) {
  if (calibrated) return "green"
  if (armed && (partId === "computers" || partId === "pad")) return "armed"
  if (powered && partId === "computers") return "powered"
  return "off"
}
