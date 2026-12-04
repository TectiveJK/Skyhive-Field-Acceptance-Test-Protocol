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
    summary: "Serial, visual check, gripper arms and e-stop, before power and the hive UI.",
  },
  {
    id: "pwr",
    title: "Power and startup",
    summary:
      "Cold start, GCS laptop on the hive LAN, SkyCommand vehicle IDs, then Open hive UI and calibrate.",
  },
  {
    id: "mot",
    title: "Lift, carousel and hatch",
    summary: "After the hive is up, prove the storage lift, carousel and hatches.",
  },
  {
    id: "drn",
    title: "Each of the five drones",
    summary: "Deploy, fly, film, and store every aircraft.",
  },
  {
    id: "bat",
    title: "Battery carousel",
    summary: "Automatic swap and no-go on a weak pack.",
  },
  {
    id: "msn",
    title: "Basic missions",
    summary:
      "Corridor, viewpoint, mid-mission return, cancel during take-off, and communication-loss failsafe.",
  },
  {
    id: "lnd",
    title: "Precision landing",
    summary: "Landed pose is accurate enough to store and swap a battery.",
  },
  {
    id: "flt",
    title: "Fleet coordination",
    summary: "All five drones deploy in order without colliding mechanically.",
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
    id: "SI-10",
    categoryId: "phy",
    category: "Mechanical inspection",
    title: "SkyHive serial number",
    why: "The acceptance record has to match the plate on this hive.",
    description:
      "Standard inspection of the hive after each flight campaign. Record the SkyHive serial number. Inspector name and date come from the unit record.",
    operatorDoes: [
      "Read the SkyHive serial plate.",
      "Enter or confirm the serial on this page.",
      "Confirm name and date of this inspection.",
    ],
    procedure: [
      "Step 1.0 — SkyHive serial number.",
      "Name and date are the field engineer and test date on this record.",
    ],
    expectedResult: "SkyHive serial number is recorded and matches the plate.",
    phase: "ground",
    coverage: "hive",
    duration: "2 min",
  },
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
    id: "SI-11",
    categoryId: "phy",
    category: "Mechanical inspection",
    title: "Top surface cleanliness",
    why: "Dirt or foreign objects on the top surface can foul a landing or a gripper.",
    description:
      "SKYHIVE PRE-FLIGHT SYSTEM INSPECTION step 1.1: is the top surface of the SkyHive free of dirt or other foreign objects?",
    operatorDoes: [
      "Walk the top surface of the hive.",
      "Remove dirt and foreign objects, or fail the check if you cannot.",
    ],
    procedure: ["Step 1.1 — Top surface free of dirt or other foreign objects."],
    expectedResult: "Top surface is clean. No dirt or foreign objects.",
    phase: "ground",
    coverage: "hive",
    duration: "5 min",
  },
  {
    id: "SI-12",
    categoryId: "phy",
    category: "Mechanical inspection",
    title: "Drone gripper arms",
    why: "A weak spring or broken gripper will drop or jam a drone.",
    description:
      "SKYHIVE PRE-FLIGHT SYSTEM INSPECTION step 1.2: check drone gripper arms. Springs OK? Parts intact? (REF Picture 1.1).",
    operatorDoes: [
      "Inspect each gripper arm against Picture 1.1.",
      "Confirm springs are present and parts are intact.",
      "Photograph any defect.",
    ],
    procedure: ["Step 1.2 — Gripper arms: springs OK, parts intact (REF Picture 1.1)."],
    expectedResult: "Gripper arms are intact. Springs are serviceable.",
    phase: "ground",
    coverage: "hive",
    duration: "5 min",
  },
  {
    id: "SI-13",
    categoryId: "phy",
    category: "Mechanical inspection",
    title: "Emergency buttons disengaged",
    why: "An e-stop left in will block power-up and motion.",
    description:
      "SKYHIVE PRE-FLIGHT SYSTEM INSPECTION step 1.3: check emergency buttons disengaged (twist anti-clockwise).",
    operatorDoes: [
      "Find every emergency button on this hive.",
      "Twist each anti-clockwise until it is disengaged.",
      "Confirm none are latched in.",
    ],
    procedure: ["Step 1.3 — Emergency buttons disengaged. Twist anti-clockwise."],
    expectedResult: "All emergency buttons are disengaged.",
    phase: "ground",
    coverage: "hive",
    duration: "2 min",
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
    id: "COM-02",
    categoryId: "pwr",
    category: "Power and startup",
    title: "GCS laptop on the hive LAN",
    why: "SkyCommand only talks to the hive if the GCS laptop is on the hive Ethernet with the correct address.",
    description:
      "Connect the operating laptop to the SkyHive by Ethernet (or StarLink if that is the approved path). Set a manual IPv4 profile so the laptop can reach Boardcom and SkyCommand.",
    operatorDoes: [
      "Plug Ethernet into the operating computer and into the SkyHive port marked Tracking Antenna (L). If a tracking antenna is fitted, use the extra Ethernet port on the tracking antenna.",
      "On the laptop, use a named network profile (for example “Hive connection SF main 1.1”).",
      "Set IPv4 to Manual. Address 10.0.1.1. Netmask 255.255.0.0. Leave gateway empty. Disable IPv6.",
      "Apply the profile. Confirm the cable link is up.",
    ],
    procedure: [
      "Ethernet is in Tracking Antenna (L), or the tracking-antenna extra port if that is fitted.",
      "Laptop IPv4 is 10.0.1.1 / 255.255.0.0. IPv6 is off.",
      "The laptop is on the hive LAN and can reach the hive (Boardcom, for example 10.0.2.31 on HIVE-004).",
    ],
    expectedResult:
      "The GCS laptop is on the hive network with address 10.0.1.1 and netmask 255.255.0.0. IPv6 is disabled. The Ethernet link is up.",
    phase: "ground",
    coverage: "hive",
    duration: "5 min",
  },
  {
    id: "COM-03",
    categoryId: "pwr",
    category: "Power and startup",
    title: "SkyCommand and vehicle IDs",
    why: "If SkyCommand does not show the hive and the expected vehicle IDs, you cannot run missions from this laptop.",
    description:
      "Open SkyCommand on the GCS laptop and confirm the hive is on the map. Then check that every required vehicle ID is present.",
    operatorDoes: [
      "In Chrome or Brave, open http://localhost/skyfence.",
      "Confirm the SkyCommand user interface appears and the hive icon is on the map at the correct geographic location.",
      "Open http://localhost:8088. Confirm all required vehicle IDs are present: GCS (laptop) vehicle ID 254; all five drones as drone#; antenna vehicle ID 251.",
      "Genset does not show on this page — do not fail the test for a missing genset.",
    ],
    procedure: [
      "SkyCommand opens at http://localhost/skyfence.",
      "Hive icon is on the map at the correct location.",
      "http://localhost:8088 shows GCS 254, five drones, and antenna 251. Genset is not listed there.",
    ],
    expectedResult:
      "SkyCommand is up. The hive is on the map. Vehicle IDs 254 (GCS), the five drones, and 251 (antenna) are present at http://localhost:8088.",
    phase: "ground",
    coverage: "hive",
    duration: "5 min",
  },
  {
    id: "COM-01",
    categoryId: "pwr",
    category: "Power and startup",
    title: "Connectivity",
    why: "If the hive, SkyCommand and a drone disagree, you cannot operate.",
    description:
      "Confirm communications between the hive, SkyCommand and all five drones. If this hive needs a software update, install the hive debian from the GCS laptop first.",
    operatorDoes: [
      "If the hive needs a software update, choose the debian (for example hive_0.1.0-b4+26ccd98_amd64.deb) in Update hive software, enter the tective password, and tap Install on hive. Do this from the GCS laptop on the hive LAN.",
      "On SkyCommand, confirm hive link and five drone links.",
      "If a link drops, note when and whether it recovers.",
    ],
    procedure: [
      "This app copies hive_*.deb to tective@<hive>.local:/home/tective/deploy and runs sudo apt install ./hive_*.deb, then reboots if that box is ticked.",
      "Hive connected. Five drones connected. No stale heartbeats during the check.",
    ],
    expectedResult:
      "Hive debian is installed when an update was required. Hive, SkyCommand and all five drones remain in communication for the check.",
    phase: "ground",
    coverage: "hive",
    duration: "10 min",
  },
  {
    id: "PHY-UI",
    categoryId: "pwr",
    category: "Power and startup",
    title: "Open hive UI",
    why: "The hive has to be powered, armed and calibrated from its own UI before anyone commands the lift, carousel or battery hatch.",
    description:
      "After cold start and connectivity, open the hive UI at this unit’s IP. Power on, arm, then calibrate. When calibration finishes, every hive part must show green. Only then run the lift, carousel and hatch checks.",
    operatorDoes: [
      "Enter the hive IP for this unit. Open hive UI on the same network as the SkyHive.",
      "Power on from the hive UI. Confirm computers come up.",
      "Arm the hive. Keep the envelope clear.",
      "Calibrate SkyHive using GCS. Calibration complete? Wait until lift, carousel, battery hatch, landing pad and computers are all green.",
      "Then check lift, carousel and battery hatch motion.",
    ],
    procedure: [
      "Open the hive UI at the recorded IP.",
      "Power on → Arm → Calibrate, in that order. Do not skip a step.",
      "All hive parts report green after calibration.",
      "Mechanical motion tests (lift, carousel, battery hatch) start only after that green state.",
    ],
    expectedResult:
      "Hive UI is reachable at the recorded IP. The hive is powered, armed and calibrated using GCS, and every part is green.",
    phase: "ground",
    coverage: "hiveUi",
    duration: "10–15 min",
  },
  {
    id: "PHY-02",
    categoryId: "mot",
    category: "Lift, carousel and hatch",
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
    categoryId: "mot",
    category: "Lift, carousel and hatch",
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
    categoryId: "mot",
    category: "Lift, carousel and hatch",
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
    id: "MSN-03",
    categoryId: "msn",
    category: "Basic missions",
    title: "Mission cancellation during take-off",
    why: "A cancelled take-off has to stop the job and put the drone in a known safe state, not keep climbing or hang on take-off.",
    description:
      "Start a mission and cancel it during the take-off phase. Verify that the drone transitions to the defined safe state and that its status is correctly displayed in SkyCommand.",
    operatorDoes: [
      "In SkyCommand, start a corridor mission from the hive.",
      "During take-off, before the drone has reached the first waypoint, cancel the mission.",
      "Watch the drone leave take-off and go to the safe state SkyCommand is configured to use.",
      "Check that the status shown in SkyCommand matches that state.",
    ],
    procedure: [
      "Start a corridor mission from the hive.",
      "Cancel during take-off, before the first waypoint.",
      "The drone leaves take-off and goes to the configured safe state.",
      "SkyCommand status matches what the drone is actually doing.",
    ],
    expectedResult:
      "Cancelling during take-off stops the mission. The drone goes to the configured safe state (the mode SkyCommand shows for a cancelled take-off), and the on-screen status matches what the drone is actually doing. It does not continue the mission or freeze on take-off.",
    phase: "airborne",
    coverage: "hive",
    duration: "10 min",
  },
  {
    id: "MSN-04",
    categoryId: "msn",
    category: "Basic missions",
    title: "Communication loss during autonomous mission",
    why: "A lost command link during a job has to trigger the failsafe, not keep flying the plan as if the operator were still in.",
    description:
      "Simulate a communication failure during an active mission. Verify that the configured communication-loss failsafe is activated and that the drone enters the expected safe state.",
    operatorDoes: [
      "In SkyCommand, start a corridor mission and wait until the drone is flying the plan on its own.",
      "Simulate a communication failure (drop the GCS / command link in the simulator).",
      "Watch that the communication-loss failsafe starts and that the drone goes to the expected safe state.",
      "Come back here and record one PASS or FAIL.",
    ],
    procedure: [
      "Start a corridor mission in SkyCommand. Wait until the drone is flying the plan on its own.",
      "Drop the GCS / command link in the simulator.",
      "The communication-loss failsafe starts. The drone goes to the expected safe state.",
      "Record PASS or FAIL on this page.",
    ],
    expectedResult:
      "After communication is lost during an autonomous mission, the communication-loss failsafe runs and the drone enters the configured safe state. It does not continue the mission as if the link were still up, and SkyCommand shows the loss and the failsafe.",
    phase: "airborne",
    coverage: "hive",
    duration: "10 min",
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
