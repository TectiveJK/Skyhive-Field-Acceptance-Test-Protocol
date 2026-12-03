import type { CategoryDef, TestDef } from "./types"

export const PROTOCOL = {
  name: "SkyHive Production & Field Acceptance",
  source: "Tective draft v1.0 — sell-readiness subset",
  scope: "One SkyHive, five drones, fifteen batteries",
  duration: "About one field day for this subset",
} as const

export const CATEGORIES: CategoryDef[] = [
  {
    id: "phy",
    title: "Mechanical inspection",
    summary: "Prove the hive is built correctly before you apply power or fly.",
  },
  {
    id: "pwr",
    title: "Power and startup",
    summary: "Cold start, inventory of five drones and fifteen batteries, clean restart.",
  },
  {
    id: "drn",
    title: "Each of the five drones",
    summary: "Identify, health-check, deploy, fly, film, and store every aircraft.",
  },
  {
    id: "bat",
    title: "Battery carousel",
    summary: "Fifteen positions, charging, swap, and no-go on a weak pack.",
  },
  {
    id: "msn",
    title: "Basic missions",
    summary: "One corridor, one viewpoint, a mid-mission return, and a complete report.",
  },
  {
    id: "lnd",
    title: "Precision landing",
    summary: "Every drone lands on the pad accurately enough to store and swap a battery.",
  },
  {
    id: "flt",
    title: "Fleet coordination",
    summary: "All five drones deploy in order without colliding mechanically.",
  },
  {
    id: "com",
    title: "SkyCommand",
    summary: "Hive, operator station and all five drones stay linked, with live video.",
  },
  {
    id: "saf",
    title: "Ground safety",
    summary: "Emergency stop and mechanical recovery on the ground.",
  },
  {
    id: "rel",
    title: "Close-out",
    summary: "One full fleet cycle and a final health inspection before sale.",
  },
]

export const TESTS: TestDef[] = [
  {
    id: "PHY-01",
    categoryId: "phy",
    category: "Mechanical inspection",
    title: "Visual inspection",
    why: "A customer cannot take a unit with transport damage, missing fasteners or pinched cables.",
    description:
      "Walk the whole SkyHive and confirm the structure, panels, doors, landing platform, connectors, fasteners and cable routing are complete and undamaged.",
    operatorDoes: [
      "Open every panel and door you can reach without tools unless the build sheet requires tools.",
      "Inspect the landing platform, five storage positions, carousel housing and cable trays.",
      "Look for cracks, dents, loose fasteners, pinched looms, foreign objects and unfinished assembly.",
      "Photograph any defect and write the defect ID in Evidence.",
    ],
    procedure: [
      "Start at the landing platform and work clockwise around the hive.",
      "Check each of the five storage bays, then the fifteen-position carousel, then doors and hatches.",
      "Confirm connectors are seated, cable ties are present, and nothing fouls a moving part.",
    ],
    expectedResult:
      "No damage, obstructions or manufacturing defects. Hive is visually complete and safe to power.",
    phase: "ground",
    coverage: "hive",
    duration: "15–20 min",
  },
  {
    id: "PHY-02",
    categoryId: "phy",
    category: "Mechanical inspection",
    title: "Lift mechanism — five positions",
    why: "If the storage lift binds or misses a slot index, that drone cannot be deployed or stored.",
    description:
      "Run the one storage lift through all five drone slots. Confirm smooth travel, alignment with the platform, indexing and position feedback.",
    operatorDoes: [
      "Clear people from the moving envelope. Confirm e-stop is reachable.",
      "Command the lift through a full up/down cycle at each of the five drone slots from SkyCommand or the service menu.",
      "Watch alignment at the platform and at the storage index. Listen for grinding or stalling.",
      "Tick each drone slot in this app as you complete it.",
    ],
    procedure: [
      "Select drone slot 1. Command the lift to that slot and extend. Confirm the reported position matches the physical stop.",
      "Command retract. Confirm the bay is clear and feedback reads stored/home.",
      "Repeat for drone slots 2, 3, 4 and 5 without resetting the hive between positions.",
    ],
    expectedResult:
      "The lift moves smoothly at all five drone slots, indexes correctly, and reports the true position. No stall, misalignment or missing feedback.",
    phase: "ground",
    coverage: "lifts",
    duration: "20 min",
  },
  {
    id: "PHY-03",
    categoryId: "phy",
    category: "Mechanical inspection",
    title: "Battery carousel — fifteen positions",
    why: "The carousel is the battery store. A missed index means a wrong pack or a jam.",
    description:
      "Index the carousel through all fifteen positions. Confirm alignment, identification and smooth movement.",
    operatorDoes: [
      "Confirm no drone is on the swap mechanism. Keep hands clear of the carousel.",
      "Command the carousel to each position in order, 1 through 15.",
      "At every stop, confirm the physical slot matches the commanded number and that the ID is readable.",
      "Tick each position in this app.",
    ],
    procedure: [
      "Home the carousel, then step one position at a time.",
      "Pause at each detent. Check alignment marks, sensor feedback and battery ID if a pack is fitted.",
      "Complete a full revolution and return to position 1 without a stall or skip.",
    ],
    expectedResult:
      "All 15 positions index, align and identify correctly. Motion is smooth. No skipped or doubled stops.",
    phase: "ground",
    coverage: "carousel",
    duration: "25 min",
  },
  {
    id: "PHY-04",
    categoryId: "phy",
    category: "Mechanical inspection",
    title: "Doors and hatches",
    why: "A door that does not close or report position will block deployment or leave the hive open in weather.",
    description:
      "Cycle every door and hatch several times. Confirm motion, closed/open feedback and interlocks.",
    operatorDoes: [
      "Identify every powered door and hatch on this unit.",
      "Command open and close at least three times each.",
      "Confirm the on-screen state matches what you see, and that a door cannot be commanded while an interlock forbids it.",
    ],
    procedure: [
      "Open. Confirm end-stop and ‘open’ feedback.",
      "Close. Confirm seal/latch and ‘closed’ feedback.",
      "Repeat the cycle three times. Attempt a conflicting command only if the interlock is designed to reject it on the ground.",
    ],
    expectedResult:
      "Every door and hatch opens and closes repeatedly, reports the correct state, and respects interlocks.",
    phase: "ground",
    coverage: "hive",
    duration: "10 min",
  },
  {
    id: "PHY-05",
    categoryId: "phy",
    category: "Mechanical inspection",
    title: "Mechanical safety interlocks",
    why: "Lift, carousel, doors and deployment must never run into each other.",
    description:
      "In a safe ground configuration, prove that conflicting lift, carousel, door and deployment motions are blocked.",
    operatorDoes: [
      "Keep all drones disarmed and stored, or physically clear of the mechanism.",
      "From the service/interlock screen, request combinations that must be forbidden (for example carousel while a lift is extended, or deploy while a door is closed).",
      "Record which commands were rejected. Do not override interlocks.",
    ],
    procedure: [
      "Put the hive in a known safe pose.",
      "Issue one conflicting command at a time.",
      "Confirm the mechanism does not move and the operator station shows a clear rejection.",
    ],
    expectedResult:
      "Conflicting motions are prevented. No unexpected movement. Interlock warnings are visible to the operator.",
    phase: "ground",
    coverage: "hive",
    duration: "15 min",
  },
  {
    id: "PWR-01",
    categoryId: "pwr",
    category: "Power and startup",
    title: "Cold startup",
    why: "A customer will power the hive from off. It has to come up cleanly the first time.",
    description:
      "Start from fully powered off. Confirm mechanics, computers, radios and SkyCommand services initialise.",
    operatorDoes: [
      "Shut the hive down completely, including computers and radios. Wait until it is dark and silent.",
      "Apply mains / site power using the normal customer start sequence.",
      "Watch the boot until SkyCommand shows the hive as ready, or until a timeout you would not accept in the field.",
    ],
    procedure: [
      "Power on. Confirm PSU and computer LEDs come up in the documented order.",
      "Wait for mechanical homing if the unit homes on boot — nobody in the envelope.",
      "Confirm SkyCommand connects, services are green, and no unexplained errors remain.",
    ],
    expectedResult:
      "Hive boots to a usable ready state. Mechanisms, computers, communications and software services initialise without unexplained faults.",
    phase: "ground",
    coverage: "hive",
    duration: "15 min",
  },
  {
    id: "PWR-02",
    categoryId: "pwr",
    category: "Power and startup",
    title: "System readiness — 5 drones, 15 batteries",
    why: "If the hive cannot see every drone and every pack, it is not a complete product.",
    description:
      "Confirm SkyCommand detects five drones and fifteen batteries. Investigate any warning you cannot explain.",
    operatorDoes: [
      "Open the fleet and battery inventory pages.",
      "Count five drone identities and fifteen battery identities.",
      "For any missing asset or persistent warning, find the cause before you fly.",
    ],
    procedure: [
      "Compare on-screen serials with the plates on the five drones and the fifteen packs.",
      "Clear only those warnings you have actually resolved.",
      "Leave unexplained warnings as Fail or Blocked — do not paper over them.",
    ],
    expectedResult:
      "Five drones and fifteen batteries are detected with matching identities. No unexplained warnings or errors.",
    phase: "ground",
    coverage: "hive",
    duration: "10 min",
  },
  {
    id: "PWR-03",
    categoryId: "pwr",
    category: "Power and startup",
    title: "Controlled shutdown and restart",
    why: "Overnight shutdown and morning restart is normal customer use.",
    description:
      "With drones safely stored, shut the hive down and start it again. Confirm it returns to operational readiness.",
    operatorDoes: [
      "Confirm all five drones are stored and disarmed.",
      "Use the normal shutdown command, then isolate power if that is the customer procedure.",
      "Restart with PWR-01’s start sequence and confirm inventory again.",
    ],
    procedure: [
      "Shutdown completes with no unexpected motion.",
      "Restart reaches ready.",
      "Five drones and fifteen batteries are still present.",
    ],
    expectedResult:
      "Clean shutdown, clean restart, hive ready for operations with full inventory.",
    phase: "ground",
    coverage: "hive",
    duration: "15 min",
  },
  {
    id: "DRN-01",
    categoryId: "drn",
    category: "Each of the five drones",
    title: "Identification and connectivity",
    why: "Wrong serial, firmware or a mute radio makes that aircraft unsellable.",
    description:
      "For each of the five drones, confirm serial number, identity, firmware and communication status.",
    operatorDoes: [
      "Enter each drone serial on the Drones board in this app.",
      "Compare the plate, SkyCommand ID and firmware version with the approved configuration.",
      "Confirm each drone is online to the hive.",
    ],
    procedure: [
      "Select D1. Read serial, ID, firmware, link state.",
      "Repeat for D2–D5. Mark each drone in this test as you go.",
    ],
    expectedResult:
      "All five drones match the configuration reference, are uniquely identified, and show a healthy link.",
    phase: "ground",
    coverage: "drones",
    duration: "15 min",
  },
  {
    id: "DRN-02",
    categoryId: "drn",
    category: "Each of the five drones",
    title: "Pre-flight health",
    why: "A drone that cannot see GNSS, a battery or the camera must not leave the hive.",
    description:
      "For each drone, confirm flight controller, GNSS, navigation sensors, battery telemetry, camera, gimbal and communications.",
    operatorDoes: [
      "Open the health page for D1, then D2–D5.",
      "Do not skip a red or stale sensor. Fix or fail it.",
      "Mark each drone in this test.",
    ],
    procedure: [
      "Check FC, GNSS fix, IMUs, magnetometer, battery telemetry, camera/gimbal and radio.",
      "Confirm values are live, not frozen.",
    ],
    expectedResult:
      "Every drone reports healthy flight-critical sensors, battery data, camera/gimbal and communications.",
    phase: "ground",
    coverage: "drones",
    duration: "20 min",
  },
  {
    id: "DRN-03",
    categoryId: "drn",
    category: "Each of the five drones",
    title: "Automated deployment",
    why: "The product is a hive, not five hand-launched aircraft. Deployment has to be automatic.",
    description:
      "Deploy each drone from its assigned storage position. Confirm lift positioning, the deployment sequence and readiness for flight.",
    operatorDoes: [
      "Complete the field briefing before this airborne test.",
      "Command an automated deploy for D1 from its assigned bay.",
      "Watch the lift, door, presentation to the pad and the ready-to-arm state.",
      "Repeat for D2–D5. You may store between drones if that is the safe sequence.",
    ],
    procedure: [
      "Operator commands deploy for the selected drone only.",
      "Lift presents that drone. Sequence completes without a stall.",
      "SkyCommand shows the drone ready, on the correct pad position.",
    ],
    expectedResult:
      "Each of the five drones deploys automatically from its own bay and reaches flight-ready without manual handling.",
    phase: "airborne",
    coverage: "drones",
    duration: "5–8 min per drone",
  },
  {
    id: "DRN-04",
    categoryId: "drn",
    category: "Each of the five drones",
    title: "Basic flight stability",
    why: "If it shakes, oscillates or fights the sticks, it is not ready for a customer.",
    description:
      "Fly an approved short flight with each drone. Confirm stable flight and normal response with no abnormal vibration or oscillation.",
    operatorDoes: [
      "Use the approved short flight (hover and a small box or similar).",
      "Watch attitude, vibration and that the aircraft tracks commands.",
      "Land back on the hive or the designated pad as the plan requires.",
      "Mark each drone. Stop the fleet if one aircraft is unsafe.",
    ],
    procedure: [
      "Arm only after a healthy pre-flight.",
      "Take off, hover, complete the short pattern, land.",
      "Note any oscillation, bias or unusual noise.",
    ],
    expectedResult:
      "All five drones fly stably, respond normally, and show no abnormal vibration or oscillation.",
    phase: "airborne",
    coverage: "drones",
    duration: "5–10 min per drone",
  },
  {
    id: "DRN-05",
    categoryId: "drn",
    category: "Each of the five drones",
    title: "Camera and gimbal",
    why: "A hive without usable video is not the product you are selling.",
    description:
      "For each drone, confirm live video, image quality, gimbal motion, orientation and the supported camera controls.",
    operatorDoes: [
      "Open live video for the airborne or on-pad drone.",
      "Pan/tilt the gimbal through its supported range. Take one still if the system supports it.",
      "Confirm picture is sharp enough for the mission type and that orientation matches the aircraft.",
    ],
    procedure: [
      "Video appears without a long black screen.",
      "Gimbal follows commands. Horizon/orientation is correct.",
      "Controls that this configuration advertises actually work.",
    ],
    expectedResult:
      "Each drone delivers stable live video and correct gimbal/camera control.",
    phase: "airborne",
    coverage: "drones",
    duration: "3–5 min per drone",
  },
  {
    id: "DRN-06",
    categoryId: "drn",
    category: "Each of the five drones",
    title: "Automated landing and storage",
    why: "If it cannot put itself away, the customer cannot run unattended cycles.",
    description:
      "Return each drone to the hive. Confirm landing, disarm, alignment and successful storage into its bay.",
    operatorDoes: [
      "Command automated return and storage for the selected drone.",
      "Do not touch the aircraft unless you must abort.",
      "Confirm it is disarmed, aligned and fully stored before the next drone.",
    ],
    procedure: [
      "Return → precision land → disarm → lift/storage sequence.",
      "SkyCommand shows stored. Bay is physically occupied by the correct drone.",
    ],
    expectedResult:
      "All five drones land, disarm, align and store automatically.",
    phase: "airborne",
    coverage: "drones",
    duration: "5–8 min per drone",
  },
  {
    id: "BAT-01",
    categoryId: "bat",
    category: "Battery carousel",
    title: "Battery inventory",
    why: "Fifteen packs must be known, charged enough to test, and reporting temperature.",
    description:
      "Confirm identity, voltage, state of charge and available temperature for all fifteen batteries.",
    operatorDoes: [
      "Open the battery inventory. Walk the carousel list 1–15.",
      "Enter each battery ID on the Batteries board. Note health / SoC.",
      "Investigate any pack that is missing, mismatched or reporting nonsense.",
    ],
    procedure: [
      "Every slot that should hold a pack shows a unique ID.",
      "Voltage, SoC and temperature (if fitted) are present and plausible.",
    ],
    expectedResult:
      "All 15 batteries are identified with live voltage, SoC and temperature data. No silent or duplicate IDs.",
    phase: "ground",
    coverage: "batteries",
    duration: "15 min",
  },
  {
    id: "BAT-02",
    categoryId: "bat",
    category: "Battery carousel",
    title: "Automated battery replacement",
    why: "The carousel exists to swap packs without a technician on the pad.",
    description:
      "After a landing, confirm the hive removes the used pack, installs a charged pack, locks it and makes the electrical connection.",
    operatorDoes: [
      "Use a drone that has landed on the pad (from DRN-06 or a dedicated swap).",
      "Command or allow the automatic battery replacement.",
      "Watch removal, install, lock and the new pack coming online.",
    ],
    procedure: [
      "Used pack is released and returned to a carousel slot.",
      "A charged pack is presented, seated, locked and electrically connected.",
      "SkyCommand shows the new battery identity on that drone.",
    ],
    expectedResult:
      "Automatic removal, installation, locking and electrical connection succeed. New pack identity is correct.",
    phase: "airborne",
    coverage: "hive",
    duration: "10 min",
  },
  {
    id: "BAT-03",
    categoryId: "bat",
    category: "Battery carousel",
    title: "Handling from every carousel position",
    why: "A hive that only swaps from slot 1 is not a fifteen-battery product.",
    description:
      "Confirm the mechanism can access and handle a battery from every carousel position.",
    operatorDoes: [
      "For each position 1–15, command access / present / handle as the service procedure allows.",
      "You do not need a full flight from every slot. You do need the mechanism to take and return a pack at that index.",
      "Mark handling on the Batteries board for each position.",
    ],
    procedure: [
      "Index to the position. Present the pack. Confirm grip/lock.",
      "Return the pack to the same slot. Confirm ID still matches.",
    ],
    expectedResult:
      "All 15 positions can present, handle and reseat a battery without jam or ID loss.",
    phase: "ground",
    coverage: "batteries",
    duration: "40–50 min",
  },
  {
    id: "BAT-04",
    categoryId: "bat",
    category: "Battery carousel",
    title: "Battery charging",
    why: "Packs have to charge in the hive the way the customer will use them.",
    description:
      "Confirm charging follows the configured logic and that status on SkyCommand is true.",
    operatorDoes: [
      "Place at least one pack that is not full into a charging slot.",
      "Watch charge state, current/voltage if shown, and that a full pack stops or tapers as configured.",
      "Compare a handheld reading if you have an approved meter.",
    ],
    procedure: [
      "A charging pack is reported as charging.",
      "A full pack is not left in an unexplained fast-charge state.",
      "Faulted packs are flagged, not silently charged.",
    ],
    expectedResult:
      "Charging matches the configured logic. Status on SkyCommand is correct.",
    phase: "ground",
    coverage: "batteries",
    duration: "20 min plus observe",
  },
  {
    id: "BAT-05",
    categoryId: "bat",
    category: "Battery carousel",
    title: "Insufficient battery — no take-off",
    why: "The hive must refuse a launch on a pack that is too low.",
    description:
      "On the ground, confirm that insufficient battery capacity blocks unauthorised take-off and raises the required warning.",
    operatorDoes: [
      "Use a pack below the configured minimum, or the approved ground simulation of that condition. Do not fly it.",
      "Command deploy/take-off as a customer would.",
      "Confirm the command is rejected and the warning is obvious.",
    ],
    procedure: [
      "Low-capacity condition is recognised.",
      "Take-off / deploy is prevented.",
      "Warning is displayed and recorded.",
    ],
    expectedResult:
      "Unauthorised take-off is prevented and the operator sees the required warning. No motors spool for flight.",
    phase: "ground",
    coverage: "hive",
    duration: "10 min",
  },
  {
    id: "MSN-01",
    categoryId: "msn",
    category: "Basic missions",
    title: "Corridor mission, hive to hive",
    why: "A complete autonomous job is the minimum a customer will pay for.",
    description:
      "Fly one complete corridor mission: deploy, take-off, fly the corridor, return, land and store.",
    operatorDoes: [
      "Load an approved corridor plan that starts and ends at this hive.",
      "Let the hive run the job. Intervene only if safety requires it.",
      "Record whether any step needed a human.",
    ],
    procedure: [
      "Deploy → take-off → corridor execution → return → land → store.",
      "Mission state in SkyCommand tracks each phase.",
    ],
    expectedResult:
      "The corridor job completes autonomously from deploy through storage, with no unplanned intervention.",
    phase: "airborne",
    coverage: "hive",
    duration: "15–25 min",
  },
  {
    id: "MSN-02",
    categoryId: "msn",
    category: "Basic missions",
    title: "Viewpoint mission, hive to hive",
    why: "Viewpoint hold is a second core job type. Corridor success is not enough.",
    description:
      "Fly an approved viewpoint mission. Confirm transit, arrival, position hold, completion and automated return.",
    operatorDoes: [
      "Load an approved viewpoint plan.",
      "Confirm the aircraft arrives, holds, finishes the look, and comes home by itself.",
    ],
    procedure: [
      "Transit → arrival event → hold → complete → automated return, land, store.",
    ],
    expectedResult:
      "Viewpoint is reached and held, then the drone returns and stores without unplanned help.",
    phase: "airborne",
    coverage: "hive",
    duration: "15–25 min",
  },
  {
    id: "MSN-06",
    categoryId: "msn",
    category: "Basic missions",
    title: "Return to hive during a mission",
    why: "The operator must be able to abort a job and get the aircraft back in the box.",
    description:
      "While a mission is running, command return to hive. Confirm interruption, return, landing and storage.",
    operatorDoes: [
      "Start an approved mission. Once it is clearly underway, command Return to Hive.",
      "Do not use a hidden engineering command — use the operator control.",
    ],
    procedure: [
      "Mission interrupts.",
      "Aircraft returns, lands and stores.",
      "SkyCommand shows the job as interrupted/returned, not as successfully completed if it was not.",
    ],
    expectedResult:
      "Return-to-hive interrupts the job and finishes with a stored, disarmed drone.",
    phase: "airborne",
    coverage: "hive",
    duration: "10–15 min",
  },
  {
    id: "MSN-08",
    categoryId: "msn",
    category: "Basic missions",
    title: "Mission completion reporting",
    why: "The customer’s record of who flew, for how long, and whether it finished must be true.",
    description:
      "After a completed job, confirm the record shows drone ID, flight duration, task completion and final status.",
    operatorDoes: [
      "Open the mission report from MSN-01 or MSN-02.",
      "Check drone ID, times, tasks and final status against what you watched.",
    ],
    procedure: [
      "Report exists without the operator exporting hidden logs.",
      "Fields match the flight you just flew.",
    ],
    expectedResult:
      "Mission report is complete and matches the actual flight: drone ID, duration, tasks, final status.",
    phase: "airborne",
    coverage: "hive",
    duration: "5 min",
  },
  {
    id: "LND-01",
    categoryId: "lnd",
    category: "Precision landing",
    title: "Precision landing — each drone",
    why: "Storage and battery swap only work if the aircraft hits the pad accurately.",
    description:
      "Confirm automated precision landing for each of the five drones.",
    operatorDoes: [
      "From a short hover or the end of a job, command automated land on the hive.",
      "Watch lateral error and heading. Note any manual takeover.",
      "Mark each drone.",
    ],
    procedure: [
      "Precision lander engages. Aircraft settles on the target.",
      "Disarm only after it is down and still.",
    ],
    expectedResult:
      "All five drones complete automated precision landing without unplanned manual intervention.",
    phase: "airborne",
    coverage: "drones",
    duration: "5 min per drone",
  },
  {
    id: "LND-03",
    categoryId: "lnd",
    category: "Precision landing",
    title: "Landing alignment for storage and swap",
    why: "A pretty landing that is rotated or offset will jam the lift or the battery gripper.",
    description:
      "Confirm position and heading after landing are inside the mechanical limits for storage and battery replacement.",
    operatorDoes: [
      "After a precision landing, look at the mechanical marks / guides.",
      "Confirm the airframe is square enough for the lift and the battery mechanism.",
      "If you would not trust an automatic swap, fail this test.",
    ],
    procedure: [
      "Aircraft is down, disarmed, on the guides.",
      "Offset and heading are within the approved mechanical tolerance.",
    ],
    expectedResult:
      "Landed pose is inside approved storage and battery-replacement tolerances.",
    phase: "airborne",
    coverage: "hive",
    duration: "5 min",
  },
  {
    id: "FLT-01",
    categoryId: "flt",
    category: "Fleet coordination",
    title: "Sequential deployment of all five",
    why: "The hive must be able to put all five aircraft to work in a controlled order.",
    description:
      "Deploy all five drones in sequence. Confirm selection, order and mechanical coordination.",
    operatorDoes: [
      "Command a sequential five-drone deployment using the operator workflow, not five unrelated clicks if a fleet command exists.",
      "Watch that the correct drone is selected each time and that the lift and doors do not clash.",
    ],
    procedure: [
      "D1–D5 deploy in the commanded order.",
      "Only one conflicting mechanism runs at a time.",
      "Fleet page shows five deployed / ready states as designed.",
    ],
    expectedResult:
      "All five drones deploy in the correct order with coordinated mechanics and no collision of the lift, doors or airframes.",
    phase: "airborne",
    coverage: "drones",
    duration: "20–30 min",
  },
  {
    id: "COM-01",
    categoryId: "com",
    category: "SkyCommand",
    title: "Connectivity",
    why: "If the hive, SkyCommand and a drone disagree, you cannot operate.",
    description:
      "Confirm communications between the hive, SkyCommand and all five drones.",
    operatorDoes: [
      "On SkyCommand, confirm hive link and five drone links.",
      "If a link drops, note when and whether it recovers.",
    ],
    procedure: [
      "Hive connected. Five drones connected. No stale heartbeats during the check.",
    ],
    expectedResult:
      "Hive, SkyCommand and all five drones remain in communication for the check.",
    phase: "ground",
    coverage: "hive",
    duration: "10 min",
  },
  {
    id: "COM-03",
    categoryId: "com",
    category: "SkyCommand",
    title: "Live video in flight",
    why: "The operator needs picture from whichever drone is working.",
    description:
      "Confirm live video is available and stable for each drone during a normal flight.",
    operatorDoes: [
      "During DRN-04 or a mission, open video for the flying drone. Repeat so all five have been seen in flight.",
      "Note freezes, long black frames or unusable delay.",
    ],
    procedure: [
      "Video is present for the selected drone throughout a short flight.",
      "Switching drones shows the correct picture.",
    ],
    expectedResult:
      "Live video is available and stable for each of the five drones in normal flight.",
    phase: "airborne",
    coverage: "drones",
    duration: "with flight tests",
  },
  {
    id: "SAF-07",
    categoryId: "saf",
    category: "Ground safety",
    title: "Emergency stop and mechanical recovery",
    why: "The field crew must be able to freeze the hive and then recover it safely.",
    description:
      "On the ground, press emergency stop and confirm motion stops, then recover the mechanics using the approved procedure.",
    operatorDoes: [
      "Put the hive in a moving but safe ground state (for example a slow lift or carousel jog), drones disarmed.",
      "Hit the physical e-stop. Confirm everything stops.",
      "Follow the approved recovery: reset, home, ready. Do not skip steps.",
    ],
    procedure: [
      "E-stop cuts motion immediately. No unexpected restart.",
      "Recovery procedure restores a safe, commanded state.",
    ],
    expectedResult:
      "Emergency stop halts mechanics at once. Approved recovery returns the hive to a safe operable state.",
    phase: "ground",
    coverage: "hive",
    duration: "10 min",
  },
  {
    id: "REL-03",
    categoryId: "rel",
    category: "Close-out",
    title: "Full fleet operational cycle",
    why: "Sale requires proof that every drone can complete a real automated job, not only a hover.",
    description:
      "Complete at least one full automated mission cycle with every drone: deploy, fly the job, land, store.",
    operatorDoes: [
      "For D1–D5, run a complete automated cycle. Corridor or viewpoint both count.",
      "Mark each drone when its cycle is clean. A cycle with a serious abort is not a pass.",
    ],
    procedure: [
      "Each drone: automated deploy → mission → land → store.",
      "Battery swap during the cycle is allowed and desirable.",
    ],
    expectedResult:
      "All five drones complete at least one full automated mission cycle without residual errors.",
    phase: "airborne",
    coverage: "drones",
    duration: "field afternoon",
  },
  {
    id: "REL-04",
    categoryId: "rel",
    category: "Close-out",
    title: "Final health inspection",
    why: "Do not ship a unit that passed flights but left a cracked arm, a chewed belt or an open fault.",
    description:
      "Inspect mechanisms, drones, batteries and logs for damage, abnormal wear and unresolved faults.",
    operatorDoes: [
      "Power down or make mechanics safe. Inspect the lift, carousel, doors, pads, five airframes and fifteen packs.",
      "Read the day’s logs for unresolved errors.",
      "List every open defect on Sign-off. Critical/major defects mean the unit is not accepted.",
    ],
    procedure: [
      "Physical walk-around.",
      "Log review.",
      "Defect list and disposition.",
    ],
    expectedResult:
      "No unrepaired damage, no abnormal wear, no unresolved critical or major faults. Unit is ready for the acceptance signature.",
    phase: "closeout",
    coverage: "hive",
    duration: "20 min",
  },
]

export const DRONE_TESTS = TESTS.filter((test) => test.coverage === "drones").map(
  (test) => test.id
)

export const BRIEFING_ITEMS: {
  key: keyof import("./types").Briefing
  title: string
  detail: string
}[] = [
  {
    key: "operatingArea",
    title: "Approved operating area",
    detail: "You are inside the approved volume. Neighbours, roads and obstacles are as briefed.",
  },
  {
    key: "authorisations",
    title: "Authorisations",
    detail: "Flight permission, site access and the approved test plan are in hand.",
  },
  {
    key: "crewRoles",
    title: "Crew roles",
    detail: "Pilot, hive operator, observer and stop authority are named and understood.",
  },
  {
    key: "weatherLimits",
    title: "Weather limits",
    detail: "Wind, visibility, precipitation and temperature are inside the approved envelope.",
  },
  {
    key: "emergencyProcedures",
    title: "Emergency procedures",
    detail: "Lost link, flyaway, fire and medical actions are briefed. Radios work.",
  },
  {
    key: "safeLandingAreas",
    title: "Safe landing areas",
    detail: "Hive pad plus at least one abort field are clear and agreed.",
  },
  {
    key: "stopCriteria",
    title: "Stop criteria",
    detail: "Anyone can stop the test. Criteria include uncommanded motion, lost video on an active flight, and weather exceedance.",
  },
]
