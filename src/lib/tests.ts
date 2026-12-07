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
    summary: "Serial, package completeness, and e-stop, before power and the hive UI.",
  },
  {
    id: "pwr",
    title: "Power and startup",
    summary:
      "Start the ReGen first (hive power and genset charge without diesel), then GCS laptop on the hive LAN, SkyCommand vehicle IDs, then Open hive UI (power on, arm, calibrate).",
  },
  {
    id: "mot",
    title: "Lift, carousel and hatch",
    summary: "After the hive is up, prove doors and hatches, then the storage lift and carousel.",
  },
  {
    id: "drn",
    title: "Each of the five drones",
    summary:
      "Propellers first, then deploy, fly, camera and gimbal (stabilization, thermal, and Jeroen’s vibration script), and store every aircraft.",
  },
  {
    id: "bat",
    title: "Battery carousel",
    summary: "Automatic swap after landing.",
  },
  {
    id: "msn",
    title: "Basic missions",
    summary: "Corridor, viewpoint, and communication-loss failsafe.",
  },
  {
    id: "flt",
    title: "Fleet coordination",
    summary: "All five drones deploy in order without colliding mechanically.",
  },
  {
    id: "gnss",
    title: "GNSS-denied mission",
    summary:
      "One ReFly flies a simple corridor and returns to the hive without GNSS. MSN-01 is the GNSS-on corridor.",
  },
  {
    id: "rel",
    title: "Close-out",
    summary: "A final health inspection before sale.",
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
    id: "PKG-01",
    categoryId: "phy",
    category: "Mechanical inspection",
    title: "Package completeness",
    why: "A hive that works on site is still not ready to sell if the trailer is missing a required peripheral — antennas, gantry, ReGen, storage rack, cables or power supplies.",
    description:
      "Walk the delivered trailer against the numbered picture on this page. Confirm every required peripheral is present and undamaged, then open the supplied boxes for cables, power supplies and other listed accessories.",
    operatorDoes: [
      "Align the trailer to the picture. Confirm the four main elements: SkyHive, ReGen (6), front storage rack (7, 8), and trailer (9).",
      "Check 1 omnidirectional antennas, 2 XY Gantry, 3 GNSS RTK, 4 electrical and communication panel, 5 landing platform.",
      "Check 6 ReGen / Diesel Electric (panel and switch facing the hive), 7 front storage, 8 transport-safe storage rack, 9 trailer.",
      "If this unit is specified with a 2 ft comms dish, it is on the front rack. If it is specified with a tracking antenna, it is in one of the two casings.",
      "Open the supplied boxes. Confirm required cables, power supplies and other listed accessories.",
      "Photograph any missing or damaged item and write it in Evidence. A missing required peripheral is a fail.",
    ],
    procedure: [
      "Trailer walked against the numbered picture. Items 1–9 present.",
      "Optional dish or tracking antenna present only if this unit is specified with them.",
      "Supplied boxes: cables, power supplies and listed accessories present and undamaged.",
    ],
    expectedResult:
      "Every required trailer peripheral is present (antennas, gantry, GNSS, panel, platform, ReGen, storage rack, trailer) plus the cables and power supplies in the boxes. Nothing needed to operate or install the hive is missing.",
    phase: "ground",
    coverage: "hive",
    duration: "10–20 min",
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
    id: "GEN-01",
    categoryId: "pwr",
    category: "Power and startup",
    title: "Starting the ReGen",
    why: "The hive runs from the trailer-mounted supply. That supply must power the hive directly and charge the genset without diesel. Loose cables, or a generator that never starts, means the unit never comes up.",
    description:
      "Connect the ReGen power and Ethernet cables, prove both supply functions, then open the ReGen page at this hive’s genset IP, set 56 V / 60 A, prime, and auto-start. Turn the generator off during deployments, swaps and stores.",
    operatorDoes: [
      "Find the ReGen power and Ethernet cables on the side of the trailer frame. Connect them to the hive.",
      "Press the ReGen power cable firmly into Genset 48V–56V. A loose connector can short.",
      "Plug Ethernet into the connector marked Genset (R).",
      "Prove function 1: the trailer-mounted supply powers the Hive directly. Tick it on this page.",
      "Prove function 2: the same supply charges the genset without diesel running. Tick it on this page. Both functions are required.",
      "From the GCS laptop on the hive LAN, pick this hive in the ReGen directory and open the genset page (http://10.0.2.xxx/).",
      "Set voltage 56 V and current 60 A, then Set limits.",
      "Press Primer and listen for the pump from the main tank to the generator. The ECU should come up.",
      "Press Auto start. Primer must already be on or Auto start will not start the generator.",
      "Watch voltage and current. They should be reasonable (around 56 V).",
      "Do not use Aux pump unless you are filling the main tank from an external tank.",
      "Turn the generator off with Auto start before every deploy, swap or store. Primer is only the fallback if Auto start does not stop it.",
    ],
    procedure: [
      "Power cable seated in Genset 48V–56V. Ethernet in Genset (R).",
      "Trailer supply powers the Hive directly.",
      "Trailer supply charges the genset with diesel off.",
      "ReGen page opens at the genset IP. SkyCommand does not control the generator.",
      "Limits 56 V / 60 A. Primer on (pump + ECU). Auto start starts the generator.",
      "Voltage and current look reasonable. Generator will be off during deploy, swap and store.",
    ],
    expectedResult:
      "Both supply functions are proven: the trailer-mounted supply powers the Hive directly and charges the genset without diesel. ReGen cables are seated, the page is reachable, the generator starts at 56 V / 60 A after primer then auto start, and it is turned off for deployments, swaps and stores.",
    phase: "ground",
    coverage: "hive",
    duration: "15–20 min",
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
      "If this hive needs a software update, choose the debian in Update hive software, enter the tective password, and tap Install on hive.",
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
    id: "PHY-UI",
    categoryId: "pwr",
    category: "Power and startup",
    title: "Open hive UI",
    why: "The hive has to be powered, armed and calibrated from its own UI before anyone commands the lift, carousel or battery hatch.",
    description:
      "After the GCS laptop is on the hive LAN and SkyCommand shows the hive, open the hive UI at this unit’s IP. Power on, arm, then calibrate. When calibration finishes, every hive part must show green. Only then run the lift, carousel and hatch checks.",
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
    id: "DRN-01",
    categoryId: "drn",
    category: "Each of the five drones",
    title: "Propeller orientation",
    why: "A propeller on the wrong motor will not lift in the right direction and can destroy the airframe on the first spool-up.",
    description:
      "On each of the five drones, confirm the four ReFly propellers are the correct hand (R or L) and sit on the correct motors. The gimbal side is the front of the drone. Align the aircraft to the diagram on this page.",
    operatorDoes: [
      "The gimbal side is the front of the drone. Align the aircraft to the diagram on this page.",
      "Positions 1 (front-right) and 2 (rear-left) must be props marked R (counter-clockwise).",
      "Positions 3 (front-left) and 4 (rear-right) must be props marked L (clockwise).",
      "Check the marking on the prop, not only the colour of the hub.",
      "If a prop is on the wrong motor, stop. Remove it with a Torx 10 bit. Fit the correct spare (1× L or 1× R, two spacers, two pre-loctited screws) and tighten to 1 N·m.",
      "Mark each of the five drones when all four props are correct.",
    ],
    procedure: [
      "Gimbal = front. Match the aircraft to the diagram.",
      "Motors 1 and 2: prop marked R (counter-clockwise).",
      "Motors 3 and 4: prop marked L (clockwise).",
      "Wrong prop: Torx 10 removal, spacers fitted, two pre-loctited screws, 1 N·m.",
    ],
    expectedResult:
      "All five drones have R props on motors 1 and 2 and L props on motors 3 and 4. No propeller is reversed or missing a spacer.",
    phase: "ground",
    coverage: "drones",
    duration: "5 min per drone",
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
    why: "A hive without usable video, a gimbal that cannot hold the picture, or a thermal camera that does not work, is not the product you are selling. Gimbal vibration will be measured by Jeroen’s script, not guessed.",
    description:
      "For each drone, confirm live video, image quality, gimbal motion, orientation, the supported camera controls, gimbal stabilization, the thermal camera, and Jeroen’s gimbal vibration script (planned automation: pass/fail).",
    operatorDoes: [
      "Open live video for the airborne or on-pad drone.",
      "Pan/tilt the gimbal through its supported range. Take one still if the system supports it.",
      "Confirm picture is sharp enough for the mission type and that orientation matches the aircraft.",
      "Check gimbal stabilization: while the aircraft hovers or makes a small yaw, the horizon and look must stay steady. Stop if it hunts, lags, or follows the airframe.",
      "Run Jeroen’s gimbal vibration script on this aircraft (planned automation). It measures gimbal vibration and returns pass or fail. Do not accept a blank, crashed or incomplete run.",
      "Review the script output: pass means vibration is inside the limit; fail means stop that drone. Record the same outcome on this drone (Pass or Fail). Paste the script line in Actual result / notes and take a photo of the script screen.",
      "Until the script is issued, keep the visual stabilization check and note “script not issued yet” in Actual result / notes. When it is issued, the script pass/fail is the recorded result for vibration.",
      "Switch to the thermal camera. Confirm the feed appears, is oriented correctly, and shows heat contrast (not a dead or flat frame). If this aircraft has no thermal camera, mark N/A with that reason.",
    ],
    procedure: [
      "Video appears without a long black screen.",
      "Gimbal follows commands. Horizon/orientation is correct.",
      "Controls that this configuration advertises actually work.",
      "Stabilization holds the picture when the airframe moves. No hunting, lag or drift.",
      "Jeroen’s script returns pass or fail for gimbal vibration. That output is reviewed on this page and recorded on the matching drone, with the script line in notes and a photo of the screen.",
      "Thermal camera feed is live, oriented correctly and shows heat contrast, or N/A with an engineering reason.",
    ],
    expectedResult:
      "Each drone delivers stable live video, correct gimbal/camera control, gimbal stabilization that holds the picture, a working thermal camera, and a reviewed pass from Jeroen’s gimbal vibration script (or a recorded note that the script is not issued yet).",
    phase: "airborne",
    coverage: "drones",
    duration: "5–8 min per drone",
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
    id: "MSN-01",
    categoryId: "msn",
    category: "Basic missions",
    title: "Corridor mission, hive to hive",
    why: "A complete autonomous job is the minimum a customer will pay for.",
    description:
      "Fly one complete corridor mission with GNSS: deploy, take-off, fly the corridor, return, land and store. GNSS-denied corridor is GNSS-01, after fleet coordination — do not combine the two.",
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
    id: "GNSS-01",
    categoryId: "gnss",
    category: "GNSS-denied mission",
    title: "GNSS Denied corridor mission",
    why: "MSN-01 only proves a corridor with GNSS. A customer still needs one ReFly to fly a simple corridor and come home when GNSS is denied. This is a dedicated airborne test, not a second tick on MSN-01.",
    description:
      "Airborne, single drone. Deploy one ReFly, fly a simple predefined corridor in GNSS-denied mode, stay inside approved path tolerances, return to this SkyHive, and store. Two successful flights. Proposed settings: 100 m AGL and 3–5 minutes — use the approved test plan if it differs.",
    operatorDoes: [
      "Confirm this drone is operational and all pre-flight checks for this flight are complete.",
      "Confirm the approved test area and GNSS-denied operating conditions. Altitude and duration follow the approved plan (proposed start point: 100 m AGL, about 3–5 minutes).",
      "Deploy one drone from this SkyHive. Automated take-off.",
      "Load a simple, predefined corridor that starts and ends at this hive. Run it in GNSS-denied mode.",
      "Watch position, altitude, speed and navigation. GNSS-denied navigation must stay up for the whole job.",
      "Confirm the drone follows the planned corridor without unintended deviations and within approved flight tolerances.",
      "Confirm the job completes and the drone starts its return to the hive on its own.",
      "Verify autonomous landing and storage inside the hive. No critical warnings or unexpected failsafes.",
      "Record this flight on this page: drone ID, battery ID, GNSS status, start/end, max altitude, duration, mission complete, return-to-hive, landing, ULog name, and observations.",
      "Repeat until two successful flights are recorded. One pass is not enough.",
    ],
    procedure: [
      "Pre-flight complete. Approved GNSS-denied area and plan.",
      "One drone deploys and takes off from the hive.",
      "Simple corridor runs in GNSS-denied mode. Navigation stays operational.",
      "Track stays on the planned corridor within approved tolerances. No unexpected position jumps, loss of control or navigation failures.",
      "Mission completes. Autonomous return, landing and storage succeed.",
      "No critical warnings or unexpected failsafe activations. ULog available.",
      "Two successful flights are recorded on this page.",
    ],
    expectedResult:
      "Two successful GNSS-denied corridor flights: take-off from the hive, GNSS-denied navigation throughout, corridor within approved tolerances, autonomous return, landing and storage, no critical warnings, and a ULog for each flight.",
    phase: "airborne",
    coverage: "hive",
    duration: "20–30 min",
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
