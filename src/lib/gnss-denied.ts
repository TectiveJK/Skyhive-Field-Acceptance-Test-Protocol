import type { GnssDeniedFlight } from "./types"

export const GNSS_DENIED_FLIGHTS = 2

export function emptyGnssDeniedFlight(): GnssDeniedFlight {
  return {
    droneId: "",
    batteryId: "",
    gnssStatus: "",
    startTime: "",
    endTime: "",
    maxAltitude: "",
    duration: "",
    missionComplete: false,
    returnToHive: false,
    landingSuccess: false,
    ulog: "",
    observations: "",
    result: null,
  }
}

export function emptyGnssDenied(): GnssDeniedFlight[] {
  return [emptyGnssDeniedFlight(), emptyGnssDeniedFlight()]
}

export function normalizeGnssDenied(flights: GnssDeniedFlight[] | undefined) {
  const next = emptyGnssDenied()
  for (let i = 0; i < GNSS_DENIED_FLIGHTS; i++) {
    next[i] = { ...next[i], ...flights?.[i] }
  }
  return next
}

export function gnssDeniedFlightProven(flight: GnssDeniedFlight) {
  return (
    flight.result === "pass" &&
    Boolean(flight.droneId.trim()) &&
    Boolean(flight.gnssStatus.trim()) &&
    flight.missionComplete &&
    flight.returnToHive &&
    flight.landingSuccess &&
    Boolean(flight.ulog.trim())
  )
}

export function gnssDeniedComplete(flights: GnssDeniedFlight[] | undefined) {
  const next = normalizeGnssDenied(flights)
  return next.every(gnssDeniedFlightProven)
}
