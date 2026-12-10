import {
  acceptanceBlockers,
  applyAcceptanceGate,
  canAccept,
  createSession,
  nextOpenTest,
} from "../src/lib/session"
import { DRONE_TESTS, TESTS } from "../src/lib/tests"
import type { ResultStatus, Session } from "../src/lib/types"

function withRegenSupplyProven(session: Session): Session {
  const now = new Date().toISOString()
  return {
    ...session,
    regenSupply: {
      hivePoweredDirect: true,
      gensetChargedNoDiesel: true,
      hivePoweredDirectAt: now,
      gensetChargedNoDieselAt: now,
    },
  }
}

function passAll(session: Session): Session {
  const now = new Date().toISOString()
  const tests = { ...session.tests }
  for (const test of TESTS) {
    tests[test.id] = {
      ...tests[test.id],
      status: "pass",
      notes: "",
      completedAt: now,
    }
  }
  return withRegenSupplyProven({
    ...session,
    tests,
    drones: session.drones.map((drone) => ({
      ...drone,
      serial: drone.serial || drone.id,
      results: Object.fromEntries(DRONE_TESTS.map((id) => [id, "pass" as ResultStatus])),
    })),
    liftPositions: session.liftPositions.map((slot) => ({ ...slot, result: "pass" })),
    carouselPositions: session.carouselPositions.map((slot) => ({
      ...slot,
      result: "pass",
    })),
  })
}

function setTest(session: Session, testId: string, status: ResultStatus, notes = "") {
  return {
    ...session,
    tests: {
      ...session.tests,
      [testId]: {
        ...session.tests[testId],
        status,
        notes,
        completedAt: new Date().toISOString(),
      },
    },
  }
}

function assert(condition: unknown, message: string) {
  if (!condition) throw new Error(message)
}

assert(
  !TESTS.some((test) => test.id === "PWR-01"),
  "PWR-01 Cold startup must not be a separate test"
)
assert(
  !TESTS.some((test) => test.id === "SI-11" || test.id === "SI-12"),
  "SI-11 and SI-12 must not be separate tests"
)
assert(
  !TESTS.some((test) => test.id === "LND-03"),
  "LND-03 landing alignment must not be a separate test"
)
assert(
  !TESTS.some((test) => test.id === "REL-03"),
  "REL-03 full fleet operational cycle must not be a separate test"
)
assert(TESTS.some((test) => test.id === "REL-04"), "REL-04 final health inspection must remain")
assert(TESTS.some((test) => test.id === "PHY-UI"), "PHY-UI Open hive UI must remain")
assert(TESTS.some((test) => test.id === "SI-13"), "SI-13 emergency buttons must remain")
assert(
  !TESTS.some((test) =>
    ["PHY-01", "COM-01", "BAT-02", "BAT-05", "MSN-06", "MSN-03", "SAF-07"].includes(test.id)
  ),
  "dropped field tests must not remain in the subset"
)
assert(
  TESTS.filter((test) => test.categoryId === "drn")[0]?.id === "DRN-01",
  "DRN-01 propeller orientation must be the first drone test"
)
assert(
  TESTS.filter((test) => test.categoryId === "pwr")[0]?.id === "GEN-01",
  "GEN-01 Starting the ReGen must be the first power test"
)
assert(TESTS.some((test) => test.title === "Starting the ReGen"), "Starting the ReGen must exist")
assert(
  TESTS.some(
    (test) =>
      test.id === "GEN-01" &&
      /powers the Hive directly/i.test(test.operatorDoes.join(" ")) &&
      /without diesel/i.test(test.operatorDoes.join(" "))
  ),
  "GEN-01 must include both trailer-supply functions"
)
assert(
  TESTS.some(
    (test) =>
      test.id === "DRN-05" &&
      /stabilization/i.test(
        `${test.description} ${test.operatorDoes.join(" ")} ${test.expectedResult}`
      ) &&
      /thermal/i.test(
        `${test.description} ${test.operatorDoes.join(" ")} ${test.expectedResult}`
      ) &&
      /Jeroen/i.test(test.operatorDoes.join(" ")) &&
      /vibration/i.test(test.operatorDoes.join(" ")) &&
      /pass or fail/i.test(test.operatorDoes.join(" ")) &&
      /Actual result/i.test(test.operatorDoes.join(" "))
  ),
  "DRN-05 must include gimbal stabilization, thermal camera, and Jeroen’s vibration script review/record"
)
assert(
  TESTS.filter((test) => test.categoryId === "phy")[1]?.id === "PKG-01",
  "PKG-01 package completeness must follow SI-10"
)
assert(TESTS.some((test) => test.title === "Package completeness"), "Package completeness must exist")
assert(
  TESTS.some(
    (test) =>
      test.id === "PKG-01" &&
      /XY Gantry/i.test(test.operatorDoes.join(" ")) &&
      /ReGen/i.test(test.operatorDoes.join(" "))
  ),
  "PKG-01 must check trailer peripherals from the numbered picture"
)
assert(TESTS.length === 21, "field subset must be 21 tests")
assert(!TESTS.some((test) => test.categoryId === "bat"), "empty battery-swap category must be gone")
assert(
  TESTS.some((test) => test.id === "GNSS-01"),
  "GNSS-01 GNSS Denied corridor mission must exist"
)
assert(
  TESTS.findIndex((test) => test.id === "GNSS-01") ===
    TESTS.findIndex((test) => test.id === "FLT-01") + 1,
  "GNSS-01 must follow FLT-01 fleet coordination"
)
assert(
  TESTS.find((test) => test.id === "GNSS-01")?.categoryId === "gnss",
  "GNSS-01 must be its own category, not combined with MSN-01"
)
assert(
  TESTS.some(
    (test) =>
      test.id === "GNSS-01" &&
      /GNSS-denied/i.test(test.operatorDoes.join(" ")) &&
      /two successful/i.test(test.operatorDoes.join(" ")) &&
      /Download the ULog/i.test(test.operatorDoes.join(" ")) &&
      /stored/i.test(test.operatorDoes.join(" "))
  ),
  "GNSS-01 must download the ULog while the drone is stored"
)

const fresh = createSession()
assert(!canAccept(fresh), "new session must not be acceptable")
assert(
  acceptanceBlockers(fresh).some((item) => item.reason.includes("has not been completed")),
  "open tests must block acceptance"
)

const failed = setTest(passAll(fresh), "SI-13", "fail")
assert(!canAccept(failed), "failed mandatory test must block acceptance")
assert(
  acceptanceBlockers(failed).some((item) => item.testId === "SI-13" && item.reason.includes("failed")),
  "failed test must be listed"
)

const blocked = setTest(passAll(fresh), "COM-02", "blocked")
assert(!canAccept(blocked), "blocked mandatory test must block acceptance")

const naBare = setTest(passAll(fresh), "MSN-04", "na")
assert(!canAccept(naBare), "N/A without notes must block acceptance")

const naNoted = setTest(passAll(fresh), "MSN-04", "na", "Not flown — weather limit")
assert(canAccept(naNoted), "N/A with an engineering reason must be allowed")

const complete = passAll(fresh)
assert(canAccept(complete), "all-pass record must be acceptable")

const dualMissing = {
  ...passAll(fresh),
  regenSupply: {
    hivePoweredDirect: false,
    gensetChargedNoDiesel: false,
    hivePoweredDirectAt: null,
    gensetChargedNoDieselAt: null,
  },
}
assert(!canAccept(dualMissing), "GEN-01 pass without both supply functions must block acceptance")

const forged = applyAcceptanceGate({
  ...failed,
  signoff: { ...failed.signoff, allMandatory: true, disposition: "accepted" },
})
assert(forged.signoff.disposition !== "accepted", "gate must clear forged Accepted")
assert(forged.signoff.allMandatory === false, "gate must clear allMandatory")

const rejected = applyAcceptanceGate({
  ...failed,
  signoff: { ...failed.signoff, disposition: "rejected" },
})
assert(rejected.signoff.disposition === "rejected", "Rejected must remain available")

const pending = applyAcceptanceGate({
  ...blocked,
  signoff: { ...blocked.signoff, disposition: "pending" },
})
assert(pending.signoff.disposition === "pending", "Pending retest must remain available")

const dronesOpen = passAll(fresh)
dronesOpen.drones[0].results[DRONE_TESTS[0]] = null
assert(!canAccept(dronesOpen), "incomplete five-drone coverage must block acceptance")

const liftsOpen = {
  ...passAll(fresh),
  liftPositions: fresh.liftPositions.map((slot) => ({ ...slot, result: null })),
}
assert(!canAccept(liftsOpen), "incomplete lift positions must block PHY-02 pass")

const resumeFresh = createSession()
assert(nextOpenTest(resumeFresh)?.id === "PKG-01", "new records resume at the first open test after SI-10")
const resumeMid = setTest(resumeFresh, "PKG-01", "pass")
assert(nextOpenTest(resumeMid)?.id === "SI-13", "resume walks to the next open test")
assert(nextOpenTest(passAll(resumeFresh)) === null, "a complete record has no next open test")

console.log("acceptance gate: all checks passed")
