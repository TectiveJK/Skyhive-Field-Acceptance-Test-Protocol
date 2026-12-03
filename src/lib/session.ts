import { emptyHiveUi } from "./hive-ui"
import {
  ALL_DRONE_CHECKLISTS_TEST_ID,
  emptyReflyChecks,
  REFLY_CHECKS,
  REFLY_TEST_ID,
} from "./standard-inspection"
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
    hiveUi: emptyHiveUi(),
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
    reflyChecks: emptyReflyChecks(),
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

function combineStatuses(statuses: (ResultStatus | null)[]): ResultStatus | null {
  if (statuses.some((status) => status === "fail")) return "fail"
  if (statuses.some((status) => status === null)) return null
  if (statuses.some((status) => status === "blocked")) return "blocked"
  if (statuses.every((status) => status === "pass")) return "pass"
  return "na"
}

export function rollupRefly(session: Session): Session {
  const droneStatuses = session.drones.map((drone) => {
    const row = session.reflyChecks[drone.id] ?? {}
    const checks = REFLY_CHECKS.map((check) => row[check.id] ?? null)
    const checkStatus = combineStatuses(checks)
    if (checkStatus === "fail") return "fail"
    if (!drone.serial.trim()) return null
    return checkStatus
  })
  const status = combineStatuses(droneStatuses)
  const stamp = status ? new Date().toISOString() : null
  return {
    ...session,
    tests: {
      ...session.tests,
      [REFLY_TEST_ID]: {
        ...session.tests[REFLY_TEST_ID],
        status,
        completedAt: status ? stamp : session.tests[REFLY_TEST_ID]?.completedAt ?? null,
      },
      [ALL_DRONE_CHECKLISTS_TEST_ID]: {
        ...session.tests[ALL_DRONE_CHECKLISTS_TEST_ID],
        status,
        completedAt: status
          ? stamp
          : session.tests[ALL_DRONE_CHECKLISTS_TEST_ID]?.completedAt ?? null,
      },
    },
  }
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

export function sellReady(session: Session) {
  const stats = progress(session)
  const drones = droneCoverage(session)
  const batteries = batteryCoverage(session)
  const failed = stats.failed > 0
  const blocked = stats.blocked > 0
  const remaining = stats.remaining > 0
  const assets =
    drones.allSerials &&
    drones.perTest.every((row) => row.allPass) &&
    batteries.allLifts &&
    batteries.allCarousel
  const allPass = stats.passed + stats.na === stats.total && stats.total > 0
  return {
    failed,
    blocked,
    remaining,
    assets,
    allPass,
    ready: allPass && assets && !failed && !blocked,
  }
}

export function withHiveSerial(session: Session, hiveSerial: string): Session {
  const closed = hiveSerial.trim().length > 0
  return {
    ...session,
    hiveSerial,
    tests: {
      ...session.tests,
      "SI-10": {
        ...session.tests["SI-10"],
        status: closed ? "pass" : null,
        completedAt: closed ? new Date().toISOString() : null,
      },
    },
  }
}

export function touch(session: Session): Session {
  return { ...session, updatedAt: new Date().toISOString() }
}
