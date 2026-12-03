import type { Session } from "./types"

const KEY = "skyhive-fat-sessions-v1"

export function loadSessions(): Session[] {
  if (typeof window === "undefined") return []
  try {
    const raw = window.localStorage.getItem(KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as Session[]
    if (!Array.isArray(parsed)) return []
    return parsed
  } catch {
    return []
  }
}

export function saveSessions(sessions: Session[]) {
  window.localStorage.setItem(KEY, JSON.stringify(sessions))
}

export function upsertSession(sessions: Session[], session: Session): Session[] {
  const index = sessions.findIndex((item) => item.id === session.id)
  const next = [...sessions]
  if (index === -1) next.unshift(session)
  else next[index] = session
  next.sort(
    (a, b) =>
      new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  )
  return next
}

export function exportSession(session: Session) {
  const blob = new Blob([JSON.stringify(session, null, 2)], {
    type: "application/json",
  })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement("a")
  const serial = session.hiveSerial.trim() || "unserialised"
  anchor.href = url
  anchor.download = `skyhive-fat-${serial}-${session.testDate}.json`
  anchor.click()
  URL.revokeObjectURL(url)
}
