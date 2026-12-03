export const REFLY_CHECKS = [
  {
    id: "2.1",
    title: "Bottom — 4× Arm LED blinking, red green white?",
  },
  {
    id: "2.2",
    title: "Bottom — Battery secure",
  },
  {
    id: "2.3",
    title: "Bottom — No visible damage to legs",
  },
  {
    id: "2.4",
    title: "Fan side — Fan operational",
  },
  {
    id: "2.5",
    title: "Gimbal — calibrated and functional",
  },
  {
    id: "2.6",
    title: "Remove the battery from the drone by placing it upside down and pinching the receptacles and lifting out.",
  },
  {
    id: "2.7",
    title: "Topside — 12× Body M4 screw visible and not loose? Tighten to 1.8 Nm.",
  },
  {
    id: "2.8",
    title: "Topside — 4× M4 screw visible and not loose, and 2× M3 screw visible and not loose?",
  },
  {
    id: "2.9",
    title: "Topside — 8× M4 screw at motor mount visible and not loose? Small torque, no gap between body and screw.",
  },
  {
    id: "2.10",
    title: "Topside — 8× M3 prop screw visible and not loose?",
  },
  {
    id: "2.11",
    title: "Topside — 4× gimbal screw visible and not loose?",
  },
  {
    id: "2.12",
    title: "Topside — Spin prop by hand — spinning smoothly, no strange noises?",
  },
  {
    id: "2.13",
    title: "Bottom — 8× M4 arm screw visible and not loose? Small torque, no gap between body and screw.",
  },
  {
    id: "2.14",
    title: "Bottom — 8× M4 locknut in place",
  },
  {
    id: "2.15",
    title: "Gimbal — all dampening rubbers in place?",
  },
  {
    id: "2.16",
    title: "Gimbal — lenses clean? If not, clean using the Lens Cleaning Manual.",
  },
] as const

export const REFLY_TEST_ID = "SI-15"
export const ALL_DRONE_CHECKLISTS_TEST_ID = "SI-17"

export function emptyReflyChecks(): Record<string, Record<string, import("./types").ResultStatus | null>> {
  const next: Record<string, Record<string, import("./types").ResultStatus | null>> = {}
  for (const n of [1, 2, 3, 4, 5]) {
    const drone: Record<string, import("./types").ResultStatus | null> = {}
    for (const check of REFLY_CHECKS) {
      drone[check.id] = null
    }
    next[`D${n}`] = drone
  }
  return next
}
