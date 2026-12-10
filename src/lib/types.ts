export type ResultStatus = "pass" | "fail" | "blocked" | "na"

export type Phase = "ground" | "airborne" | "closeout"

export type Coverage =
  | "hive"
  | "drones"
  | "batteries"
  | "lifts"
  | "carousel"
  | "hiveUi"

export interface HiveUiState {
  powered: boolean
  armed: boolean
  calibrated: boolean
  poweredAt: string | null
  armedAt: string | null
  calibratedAt: string | null
}

export interface RegenSupplyState {
  hivePoweredDirect: boolean
  gensetChargedNoDiesel: boolean
  hivePoweredDirectAt: string | null
  gensetChargedNoDieselAt: string | null
}

export interface GnssDeniedFlight {
  droneId: string
  batteryId: string
  gnssStatus: string
  startTime: string
  endTime: string
  maxAltitude: string
  duration: string
  missionComplete: boolean
  returnToHive: boolean
  landingSuccess: boolean
  ulog: string
  observations: string
  result: ResultStatus | null
}

export interface UlogRecord {
  id: string
  name: string
  source: "hive" | "gcs" | "device"
  capturedAt: string
}

export interface TestDef {
  id: string
  categoryId: string
  category: string
  title: string
  why: string
  description: string
  operatorDoes: string[]
  procedure: string[]
  expectedResult: string
  phase: Phase
  coverage: Coverage
  duration: string
}

export interface CategoryDef {
  id: string
  title: string
  summary: string
}

export interface TestPhoto {
  id: string
  dataUrl: string
  capturedAt: string
}

export interface TestCopyOverride {
  why?: string
  description?: string
  operatorDoes?: string[]
  procedure?: string[]
  expectedResult?: string
}

export interface TestResult {
  status: ResultStatus | null
  notes: string
  evidence: string
  photos: TestPhoto[]
  checklist: boolean[]
  completedAt: string | null
}

export interface DroneSlot {
  id: string
  serial: string
  results: Record<string, ResultStatus | null>
  notes: Record<string, string>
}

export interface BatterySlot {
  position: number
  batteryId: string
  healthCharge: string
  handling: ResultStatus | null
  notes: string
}

export interface PositionCheck {
  position: number
  result: ResultStatus | null
}

export interface Briefing {
  operatingArea: boolean
  authorisations: boolean
  crewRoles: boolean
  weatherLimits: boolean
  emergencyProcedures: boolean
  safeLandingAreas: boolean
  stopCriteria: boolean
}

export interface Signoff {
  allMandatory: boolean
  allAssets: boolean
  safetyReviewed: boolean
  logsRecorded: boolean
  engineeringApproval: boolean
  disposition: "accepted" | "rejected" | "pending" | null
  defects: string
  engineerName: string
  engineerDate: string
  approverName: string
  approverDate: string
}

export interface Session {
  id: string
  createdAt: string
  updatedAt: string
  hiveSerial: string
  hiveIp: string
  regenIp: string
  hiveHost: string
  hiveDebPackage: string
  hiveDebUpdatedAt: string | null
  hiveUi: HiveUiState
  regenSupply: RegenSupplyState
  gnssDenied: GnssDeniedFlight[]
  gnssUlogs: UlogRecord[]
  testDate: string
  location: string
  engineer: string
  crew: string
  skyCommandBuild: string
  droneFirmware: string
  approvedPlan: string
  weather: string
  briefing: Briefing
  tests: Record<string, TestResult>
  drones: DroneSlot[]
  batteries: BatterySlot[]
  liftPositions: PositionCheck[]
  carouselPositions: PositionCheck[]
  signoff: Signoff
  savedBy?: string
}

export interface Operator {
  name: string
  email: string
  sample: boolean
}

export type View =
  | { name: "home" }
  | { name: "unit" }
  | { name: "briefing" }
  | { name: "tests" }
  | { name: "test"; testId: string }
  | { name: "signoff" }
  | { name: "report" }
