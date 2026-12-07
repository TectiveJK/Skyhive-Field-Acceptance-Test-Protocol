import { emptyGnssDenied, gnssDeniedComplete, normalizeGnssDenied } from "./gnss-denied"
import { emptyHiveUi } from "./hive-ui"
import { emptyRegenSupply, regenSupplyComplete } from "./regen-supply"
import { DRONE_TESTS, TESTS } from "./tests"
import type {
  BatterySlot,
  Briefing,
  DroneSlot,
  ResultStatus,
  Session,
  Signoff,
  TestResult,
} from "./types"

function emptyResult(): TestResult {
  return { status: null, notes: "", evidence: "", photos: [], completedAt: null }
}

function emptyBriefing(): Briefing {
  return {
    operatingArea: false,
    authorisations: false,
    crewRoles: false,
    weatherLimits: false,
    emergencyProcedures: false,
    safeLandingAreas: false,
    stopCriteria: false,
  }
}

function emptySignoff(): Signoff {
  return {
    allMandatory: false,
    allAssets: false,
    safetyReviewed: false,
    logsRecorded: false,
    engineeringApproval: false,
    disposition: null,
    defects: "",
    engineerName: "",
    engineerDate: "",
    approverName: "",
    approverDate: "",
  }
}

export function createSession(): Session {
  const now = new Date()
  const tests: Record<string, TestResult> = {}
  for (const test of TESTS) {
    tests[test.id] = emptyResult()
  }
  tests["SI-10"] = {
    ...emptyResult(),
    status: "pass",
    completedAt: now.toISOString(),
  }

  const droneResults: Record<string, ResultStatus | null> = {}
  const droneNotes: Record<string, string> = {}
  for (const id of DRONE_TESTS) {
    droneResults[id] = null
    droneNotes[id] = ""
  }

  const drones: DroneSlot[] = [1, 2, 3, 4, 5].map((n) => ({
    id: `D${n}`,
    serial: "",
    results: { ...droneResults },
    notes: { ...droneNotes },
  }))

  const batteries: BatterySlot[] = Array.from({ length: 15 }, (_, i) => ({
    position: i + 1,
    batteryId: "",
    healthCharge: "",
    handling: null,
    notes: "",
  }))

  return {
    id: crypto.randomUUID(),
    createdAt: now.toISOString(),
    updatedAt: now.toISOString(),
    hiveSerial: "",
    hiveIp: "",
    regenIp: "",
    hiveHost: "",
    hiveDebPackage: "",
    hiveDebUpdatedAt: null,
    hiveUi: emptyHiveUi(),
    regenSupply: emptyRegenSupply(),
    gnssDenied: emptyGnssDenied(),
    testDate: now.toISOString().slice(0, 10),
    location: "",
    engineer: "",
    crew: "",
    skyCommandBuild: "",
    droneFirmware: "",
    approvedPlan: "",
    weather: "",
    briefing: emptyBriefing(),
    tests,
    drones,
    batteries,
    liftPositions: [1, 2, 3, 4, 5].map((position) => ({
      position,
      result: null,
    })),
    carouselPositions: Array.from({ length: 15 }, (_, i) => ({
      position: i + 1,
      result: null,
    })),
    signoff: emptySignoff(),
    savedBy: "",
  }
}

export function briefingComplete(session: Session): boolean {
  return Object.values(session.briefing).every(Boolean)
}

export function testStatus(session: Session, testId: string): ResultStatus | null {
  return session.tests[testId]?.status ?? null
}

export function isClosed(status: ResultStatus | null): boolean {
  return status !== null
}

export function progress(session: Session) {
  const total = TESTS.length
  const counted = TESTS.filter((test) => isClosed(session.tests[test.id]?.status ?? null))
  const passed = counted.filter((test) => session.tests[test.id]?.status === "pass")
  const failed = counted.filter((test) => session.tests[test.id]?.status === "fail")
  const blocked = counted.filter((test) => session.tests[test.id]?.status === "blocked")
  const na = counted.filter((test) => session.tests[test.id]?.status === "na")
  return {
    total,
    done: counted.length,
    passed: passed.length,
    failed: failed.length,
    blocked: blocked.length,
    na: na.length,
    remaining: total - counted.length,
    percent: Math.round((counted.length / total) * 100),
  }
}

export function droneCoverage(session: Session) {
  const serials = session.drones.filter((drone) => drone.serial.trim()).length
  const perTest = DRONE_TESTS.map((testId) => {
    const slots = session.drones.map((drone) => drone.results[testId] ?? null)
    const done = slots.filter((status) => status !== null).length
    const passed = slots.filter((status) => status === "pass").length
    const failed = slots.filter((status) => status === "fail").length
    return { testId, done, passed, failed, complete: done === 5, allPass: passed === 5 }
  })
  return { serials, perTest, allSerials: serials === 5 }
}

export function batteryCoverage(session: Session) {
  const identified = session.batteries.filter((slot) => slot.batteryId.trim()).length
  const handled = session.batteries.filter((slot) => slot.handling !== null).length
  const handledPass = session.batteries.filter((slot) => slot.handling === "pass").length
  const liftsDone = session.liftPositions.filter((slot) => slot.result !== null).length
  const liftsPass = session.liftPositions.filter((slot) => slot.result === "pass").length
  const carouselDone = session.carouselPositions.filter((slot) => slot.result !== null).length
  const carouselPass = session.carouselPositions.filter((slot) => slot.result === "pass").length
  return {
    identified,
    handled,
    handledPass,
    allIdentified: identified === 15,
    allHandled: handled === 15,
    liftsDone,
    liftsPass,
    allLifts: liftsPass === 5,
    carouselDone,
    carouselPass,
    allCarousel: carouselPass === 15,
  }
}

export interface AcceptanceBlocker {
  testId: string | null
  reason: string
}

export function acceptanceBlockers(session: Session): AcceptanceBlocker[] {
  const blockers: AcceptanceBlocker[] = []
  const drones = droneCoverage(session)
  const batteries = batteryCoverage(session)

  for (const test of TESTS) {
    const result = session.tests[test.id]
    const status = result?.status ?? null
    if (status === null) {
      blockers.push({
        testId: test.id,
        reason: `${test.id} · ${test.title} has not been completed`,
      })
      continue
    }
    if (status === "fail") {
      blockers.push({
        testId: test.id,
        reason: `${test.id} · ${test.title} failed`,
      })
      continue
    }
    if (status === "blocked") {
      blockers.push({
        testId: test.id,
        reason: `${test.id} · ${test.title} is blocked`,
      })
      continue
    }
    if (status === "na" && !result?.notes.trim()) {
      blockers.push({
        testId: test.id,
        reason: `${test.id} · ${test.title} is N/A without an engineering reason`,
      })
    }
  }

  for (const row of drones.perTest) {
    const status = session.tests[row.testId]?.status ?? null
    if (status !== "pass") continue
    if (!row.allPass) {
      const test = TESTS.find((item) => item.id === row.testId)
      blockers.push({
        testId: row.testId,
        reason: `${row.testId} · ${test?.title ?? "drone test"} is not complete for all five drones`,
      })
    }
  }

  if ((session.tests["PHY-02"]?.status ?? null) === "pass" && !batteries.allLifts) {
    blockers.push({
      testId: "PHY-02",
      reason: "PHY-02 · Lift mechanism is not passed at all five positions",
    })
  }
  if ((session.tests["PHY-03"]?.status ?? null) === "pass" && !batteries.allCarousel) {
    blockers.push({
      testId: "PHY-03",
      reason: "PHY-03 · Carousel is not passed at all fifteen positions",
    })
  }

  if ((session.tests["GEN-01"]?.status ?? null) === "pass" && !regenSupplyComplete(session.regenSupply)) {
    if (!session.regenSupply?.hivePoweredDirect) {
      blockers.push({
        testId: "GEN-01",
        reason: "GEN-01 · Trailer supply has not been proven to power the Hive directly",
      })
    }
    if (!session.regenSupply?.gensetChargedNoDiesel) {
      blockers.push({
        testId: "GEN-01",
        reason: "GEN-01 · Trailer supply has not been proven to charge the genset without diesel",
      })
    }
  }

  if ((session.tests["GNSS-01"]?.status ?? null) === "pass" && !gnssDeniedComplete(session.gnssDenied)) {
    blockers.push({
      testId: "GNSS-01",
      reason:
        "GNSS-01 · Two successful GNSS-denied corridor flights are not recorded (drone ID, GNSS status, mission, return, landing, ULog)",
    })
  }

  return blockers
}

export function canAccept(session: Session): boolean {
  return acceptanceBlockers(session).length === 0
}

export function applyAcceptanceGate(session: Session): Session {
  if (canAccept(session)) return session
  return {
    ...session,
    signoff: {
      ...session.signoff,
      allMandatory: false,
      disposition:
        session.signoff.disposition === "accepted" ? null : session.signoff.disposition,
    },
  }
}

export function sellReady(session: Session) {
  const stats = progress(session)
  const drones = droneCoverage(session)
  const batteries = batteryCoverage(session)
  const failed = stats.failed > 0
  const blocked = stats.blocked > 0
  const remaining = stats.remaining > 0
  const assets =
    drones.perTest.every((row) => row.allPass) &&
    batteries.allLifts &&
    batteries.allCarousel
  const allPass = stats.passed + stats.na === stats.total && stats.total > 0
  const accept = canAccept(session)
  return {
    failed,
    blocked,
    remaining,
    assets,
    allPass,
    ready: accept,
  }
}

export function withHiveSerial(session: Session, hiveSerial: string): Session {
  return {
    ...session,
    hiveSerial,
    tests: {
      ...session.tests,
      "SI-10": {
        ...session.tests["SI-10"],
        status: "pass",
        completedAt: session.tests["SI-10"]?.completedAt ?? new Date().toISOString(),
      },
    },
  }
}

export function touch(session: Session): Session {
  return { ...session, updatedAt: new Date().toISOString() }
}

export function normalizeSession(session: Session): Session {
  const tests: Record<string, TestResult> = {}
  for (const test of TESTS) {
    const existing = session.tests[test.id]
    tests[test.id] = existing
      ? { ...emptyResult(), ...existing, photos: existing.photos ?? [] }
      : emptyResult()
  }
  tests["SI-10"] = {
    ...tests["SI-10"],
    status: "pass",
    completedAt: tests["SI-10"]?.completedAt ?? new Date().toISOString(),
  }
  return applyAcceptanceGate({
    ...session,
    hiveIp: session.hiveIp ?? "",
    regenIp: session.regenIp ?? "",
    hiveHost: session.hiveHost ?? "",
    hiveDebPackage: session.hiveDebPackage ?? "",
    hiveDebUpdatedAt: session.hiveDebUpdatedAt ?? null,
    hiveUi: { ...emptyHiveUi(), ...session.hiveUi },
    regenSupply: { ...emptyRegenSupply(), ...session.regenSupply },
    gnssDenied: normalizeGnssDenied(session.gnssDenied),
    savedBy: session.savedBy ?? "",
    tests,
  })
}

export function isReportId(id: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    id
  )
}
