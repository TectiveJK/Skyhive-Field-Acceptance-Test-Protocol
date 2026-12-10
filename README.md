# SkyHive Field Acceptance

Field checklist for proving a **new-build SkyHive** is ready to sell. Opens on Tective computers.

Repository: [github.com/TectiveJK/Skyhive-Field-Acceptance-Test-Protocol](https://github.com/TectiveJK/Skyhive-Field-Acceptance-Test-Protocol)

One hive, **five drones**, **fifteen batteries**. Each test tells the operator what to do, the expected procedure, and the expected result, then records Pass / Fail / Blocked / N/A.

Access is limited to **Tective Google SSO**. Only Google accounts whose email ends in `@tective.nl` can sign in. Every other address is refused. The Tective logo appears on sign-in, the home header, and the session bar. Under the logo the header shows a large 24-hour clock and the date (Europe/Amsterdam), with live weather to the right: temperature, conditions, wind speed and direction with gusts, and sunrise and sunset. If the unit record has a site name, weather is for that place; otherwise it uses this device’s location.

## Open the app

Field app: [https://skyhive-field-acceptance.apps.grok.bot](https://skyhive-field-acceptance.apps.grok.bot)

Sign in with your `@tective.nl` Google account. On an iPad you can then **Share → Add to Home Screen**. Acceptance reports are stored in the Tective archive, so engineering and management can open previous results from any signed-in device. This app also keeps a local copy if the network drops.

## Run locally

```bash
git clone https://github.com/TectiveJK/Skyhive-Field-Acceptance-Test-Protocol.git
cd Skyhive-Field-Acceptance-Test-Protocol
npm install
npm run dev
```

Open [http://127.0.0.1:4317](http://127.0.0.1:4317).

Local development needs `AUTH_SECRET` in the environment (a long random string; do not commit it). With no Google OAuth secrets on this machine, `next dev` offers a **sample `@tective.nl` operator**. Production builds never include that path. Local reports use an in-memory sample archive; the published app uses its own Postgres database.

## Tective SSO

The live app needs these secrets in Cursor (Publish settings → Secrets). Do not put them in the repo or in chat.

| Secret | Used for |
| --- | --- |
| `AUTH_SECRET` | Session signing. Use a long random string. |
| `AUTH_GOOGLE_ID` | Google Cloud OAuth client ID |
| `AUTH_GOOGLE_SECRET` | Google Cloud OAuth client secret |

After sign-in the app still checks that the email is `@tective.nl`.

Redirect URIs to register with Google (Web client). The live app must use the grok.bot URI, not an internal vercel.app host:

- `https://skyhive-field-acceptance.apps.grok.bot/api/auth/callback/google`
- `http://127.0.0.1:4317/api/auth/callback/google` (local)

## What is in the app

This is the field subset of Tective’s Production & Field Acceptance Test Protocol (draft v1.0). The full protocol has 63 scenarios. This app keeps the 21 tests an operator can run on site that decide whether the unit ships.

| Category | What you prove |
| --- | --- |
| Mechanical | SkyHive serial first, then package completeness (trailer peripherals 1–9 plus cables and power supplies in the boxes), then emergency buttons disengaged |
| Power | Starting the ReGen first (trailer supply powers the hive and charges the genset without diesel), then GCS laptop on hive LAN (hive debian update lives here), SkyCommand vehicle IDs, then Open hive UI (power on, arm, calibrate) |
| Lift, carousel and hatch | Doors and hatches first, then storage lift and fifteen carousel positions |
| Each drone | Propeller orientation first, then deploy, short flight, camera and gimbal (stabilization, thermal, Jeroen vibration script), store |
| Missions | Corridor, viewpoint, and communication-loss failsafe |
| Fleet | Sequential deploy of all five |
| GNSS-denied | One ReFly, simple corridor without GNSS, two successful returns to hive |
| Close-out | Final health inspection |

Not in this subset (leave them on the engineering plan): HITL/SITL fault injection and advanced in-flight command modes. These field tests were also dropped from the app because they duplicate later work or are not a separate sign-off: **PWR-01 Cold startup** (power on is on Open hive UI), **SI-11 Top surface cleanliness**, **SI-12 Drone gripper arms**, **LND-03 Landing alignment for storage and swap**, **REL-03 Full fleet operational cycle**, **PHY-01 Visual inspection**, **COM-01 Connectivity**, **BAT-02 Automated battery replacement**, **BAT-05 Insufficient battery — no take-off**, **MSN-06 Return to hive during a mission**, **MSN-03 Mission cancellation during take-off**, and **SAF-07 Emergency stop and mechanical recovery**.

## Current field tests

21 tests. SI-10 always counts as passed.

| Order | ID | Test |
| --- | --- | --- |
| Mechanical | SI-10 | SkyHive serial number |
| | PKG-01 | Package completeness (trailer peripherals) |
| | SI-13 | Emergency buttons disengaged |
| Power | GEN-01 | Starting the ReGen (first; dual-function supply) |
| | COM-02 | GCS laptop on the hive LAN |
| | COM-03 | SkyCommand and vehicle IDs |
| | PHY-UI | Open hive UI |
| Lift, carousel and hatch | PHY-04 | Doors and hatches (first) |
| | PHY-02 | Lift mechanism — five positions |
| | PHY-03 | Battery carousel — fifteen positions |
| Each drone | DRN-01 | Propeller orientation (first) |
| | DRN-03 | Automated deployment |
| | DRN-04 | Basic flight stability |
| | DRN-05 | Camera and gimbal (stabilization, thermal, vibration script) |
| | DRN-06 | Automated landing and storage |
| Missions | MSN-01 | Corridor mission, hive to hive |
| | MSN-02 | Viewpoint mission, hive to hive |
| | MSN-04 | Communication loss during autonomous mission |
| Fleet | FLT-01 | Sequential deployment of all five |
| GNSS-denied | GNSS-01 | GNSS Denied corridor mission (after fleet) |
| Close-out | REL-04 | Final health inspection |

## Field use

1. Sign in with a `@tective.nl` account.
2. Start a new SkyHive and enter serial, hive IP, site, crew and software. Under the Tective logo the header shows a large 24-hour clock and the date, with live weather to the right (temperature, conditions, wind with gusts, sunrise and sunset). The site name drives the weather; if it is empty, the app uses this device’s location.
3. Complete the briefing before the first flight.
4. Walk tests in order. **SI-10 SkyHive serial number** is always counted as passed (no Pass/Fail pad) so a complete run can close **21/21**. Enter the serial on that page or on the unit record. Then **PKG-01 Package completeness**: walk the trailer against the numbered picture (omnidirectional antennas, XY Gantry, GNSS RTK, side panel, platform, ReGen, storage rack, trailer). Optional 2 ft comms dish and tracking antenna only if this unit is specified with them. Then the supplied boxes: cables, power supplies and other listed accessories. A missing required peripheral fails the test. Then **emergency buttons disengaged**. Visual inspection is not a separate test. **Power and startup** starts with **GEN-01 Starting the ReGen**: cables from the trailer frame into Genset 48V–56V (firm — a loose connector can short) and Genset (R) Ethernet. Prove both trailer-supply functions: it powers the Hive directly, and it charges the genset without diesel. Tick both on the test page — **Accepted** will not close while either is open. Then the ReGen page at the genset IP (Skyfence-004 is `http://10.0.2.34/`). Set 56 V / 60 A, Primer, then Auto start. SkyCommand does not start the generator. Turn it off with Auto start before every deploy, swap or store. Then GCS laptop on the hive LAN (10.0.1.1 / 255.255.0.0), SkyCommand and vehicle IDs, then **Open hive UI**. Cold startup and Connectivity are not separate tests — Power on lives on Open hive UI. On **GCS laptop on the hive LAN**, choose the hive debian (for example `hive_0.1.0-b4+26ccd98_amd64.deb`) in **Update hive software**, enter the tective password, and tap **Install on hive**. The app copies the file and runs `apt install` — no terminal. Do this from the GCS laptop on the hive LAN (`npm run dev`); the live website cannot SSH to the hive. On Open hive UI, pick the hive from the **Hive IP directory** (Networking Convention Overview: IBB / Skyfence / Agri Boardcom addresses) then Power on, Arm and Calibrate. Lift, carousel and hatch wait until every hive part is green: **PHY-04 Doors and hatches** first, then lift, then carousel. **Each of the five drones** starts with **DRN-01 Propeller orientation**: the page shows the four-motor picture (red triangle is the front). Motors 1 and 2 take an R prop (counter-clockwise); motors 3 and 4 take an L prop (clockwise). On **DRN-05 Camera and gimbal**, Jeroen’s planned script measures gimbal vibration and returns pass/fail. Review that output, mark the matching drone Pass or Fail, paste the script line in notes, and take a photo of the script screen. Until the script is issued, keep the visual stabilization check and note “script not issued yet”. After fleet coordination, **GNSS-01 GNSS Denied corridor mission**: one ReFly, a simple corridor without GNSS, two successful autonomous returns and stores. Leave the drone stored and tap **Download ULog** (GCS laptop on the hive LAN). MSN-01 stays the GNSS-on corridor. Ground tests can run first; airborne tests warn until briefing is ticked.
5. The home list is newest-first. Search by serial, site or engineer, and filter **Still open** or **Accepted**. Delete lives under the ⋯ menu, not next to Open. **Continue** on a card (and on the test list) opens the first unfinished test. **Up next** is highlighted on the list.
6. Each test page opens on the **expected result** and the **Pass / Fail / Blocked / N/A** pad (or the five-drone / lift / carousel grid). Tick **Do this** as you work. Long protocol copy and the protocol editor sit under **Protocol notes (engineering)**. **Previous test** and **Next test** stay on a bar above Unit / Tests / Sign-off. The header **All units** leaves the hive; other header back labels stay inside this record (**Tests**, **Unit**, **Sign-off**).
7. Tap a drone or carousel slot to **Pass**. Tap again to undo. **···** is Fail or Blocked, and those ask for confirmation. There is no pass-all. On sign-off, each acceptance blocker is a button that opens that test.
8. On each test page, **Take photo** opens this device’s camera (iPad, phone, or a computer with a webcam) and stores the picture on that test. **Upload photo** still picks a picture from the library. **Export PDF** prints those pictures on the report, grouped under each test. The on-screen printable report shows them too.
9. Sign off, export JSON, and **Export PDF** to save the field report as a file on this computer (it does not open the print dialog). Every save also writes the report to the **Tective archive**, so another signed-in Tective computer sees the same unit list. **Accepted** is locked until every mandatory test is closed — see **Final acceptance** below.

N/A still needs an engineering reason in the notes. Do not fly a blocked or failed aircraft to “see if it recovers.”

## Final acceptance

The app will not let anyone mark a unit **Accepted** while a mandatory test is failed, blocked, or still open. All **21** field tests in this subset are mandatory.

| Result | Can the unit be accepted? |
| --- | --- |
| Pass | Yes, once every other mandatory test is also closed |
| N/A with an engineering reason in the notes | Yes |
| N/A with empty notes | No |
| Fail | No |
| Blocked | No |
| Open (not completed) | No |

If a drone test is marked Pass, all five aircraft must be passed. If **PHY-02 Lift** is marked Pass, all five lift positions must be passed. If **PHY-03 Carousel** is marked Pass, all fifteen carousel positions must be passed.

Sign-off lists the blocking tests, greys out **Accepted**, and ignores a tap. **Rejected** and **Pending retest** stay available so a unit that cannot ship can still be closed. Home cards show **Not accepted**, **Pending retest**, **Rejected**, or **Accepted**. The archive, this app’s local copy, JSON export, and the PDF all strip a forged Accepted, so a report cannot be stored as accepted while mandatory work is still open.

## Tective archive

Signed-in `@tective.nl` accounts share one report list. A record started in this app appears for engineering and management on any other authorised device. Deletes remove it from the archive, not only from that computer. If the hive site has no network, this app still keeps a local copy and uploads it when the link is back.

## Update hive software

On **Power and startup → GCS laptop on the hive LAN**, choose the hive debian in **Update hive software**. Example: `hive_0.1.0-b4+26ccd98_amd64.deb`. Pick the hive in the directory so the host is set (for example `skyhive-sf-004.local`). Enter the tective SSH password and tap **Install on hive**.

This app then runs the same steps as a GCS laptop terminal, without you opening one:

```bash
scp Downloads/Hive/hive_0.1.0-b4+26ccd98_amd64.deb tective@skyhive-sf-004.local:/home/tective/deploy
ssh tective@skyhive-sf-004.local
cd deploy/
sudo apt install ./hive_0.1.0-b4+26ccd98_amd64.deb
sudo reboot
```

Use the **local app on the GCS laptop** (`npm run dev`, laptop on the hive LAN). The live website cannot reach `*.local` or `10.0.2.x`. Copy commands / download script remain as a fallback. The hive password is not stored. The debian name is recorded on the unit and shown on the field report.

Clone this protocol from GitHub:

```bash
git clone https://github.com/TectiveJK/Skyhive-Field-Acceptance-Test-Protocol.git
```
