import { emptyHiveUi } from "./hive-ui"
import { emptyReflyChecks, REFLY_CHECKS } from "./standard-inspection"
import { TESTS } from "./tests"
import type { Session, TestResult } from "./types"

const KEY = "skyhive-fat-sessions-v1"

export function loadSessions(): Session[] {
  if (typeof window === "undefined") return []
  try {
    const raw = window.localStorage.getItem(KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as Session[]
    if (!Array.isArray(parsed)) return []
    return parsed.map(normalizeSession)
  } catch {
    return []
  }
}

function emptyResult(): TestResult {
  return { status: null, notes: "", evidence: "", photos: [], completedAt: null }
}

function normalizeSession(session: Session): Session {
  const tests: Record<string, TestResult> = { ...session.tests }
  for (const test of TESTS) {
    const existing = tests[test.id]
    tests[test.id] = existing
      ? { ...emptyResult(), ...existing, photos: existing.photos ?? [] }
      : emptyResult()
  }
  const reflyChecks = emptyReflyChecks()
  for (const droneId of Object.keys(reflyChecks)) {
    const existing = session.reflyChecks?.[droneId] ?? {}
    for (const check of REFLY_CHECKS) {
      reflyChecks[droneId][check.id] = existing[check.id] ?? null
    }
  }
  return {
    ...session,
    hiveIp: session.hiveIp ?? "",
    hiveUi: { ...emptyHiveUi(), ...session.hiveUi },
    reflyChecks,
    tests,
  }
}

export function saveSessions(
  sessions: Session[]
): { ok: true } | { ok: false; reason: string } {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(sessions))
    return { ok: true }
  } catch {
    return {
      ok: false,
      reason:
        "This iPad is out of storage for photos. Remove a photo or export the record, then try again.",
    }
  }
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
