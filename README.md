# SkyHive Field Acceptance

iPad field checklist for proving a **new-build SkyHive** is ready to sell.

Repository: [github.com/TectiveJK/Skyhive-Field-Acceptance-Test-Protocol](https://github.com/TectiveJK/Skyhive-Field-Acceptance-Test-Protocol)

One hive, **five drones**, **fifteen batteries**. Each test tells the operator what to do, the expected procedure, and the expected result, then records Pass / Fail / Blocked / N/A.

Access is limited to **Tective Google SSO**. Only Google accounts whose email ends in `@tective.nl` can sign in. Every other address is refused.

## Open the app

Field iPad: [https://skyhive-field-acceptance.apps.grok.bot](https://skyhive-field-acceptance.apps.grok.bot)

Sign in with your `@tective.nl` Google account, then **Share → Add to Home Screen**. Records stay in that iPad’s browser.

## Run locally

```bash
git clone https://github.com/TectiveJK/Skyhive-Field-Acceptance-Test-Protocol.git
cd Skyhive-Field-Acceptance-Test-Protocol
npm install
npm run dev
```

Open [http://127.0.0.1:4317](http://127.0.0.1:4317).

Local development needs `AUTH_SECRET` in the environment (a long random string; do not commit it). With no Google OAuth secrets on this machine, `next dev` offers a **sample `@tective.nl` operator**. Production builds never include that path.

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

This is the field subset of Tective’s Production & Field Acceptance Test Protocol (draft v1.0). The full protocol has 63 scenarios. This app keeps the 31 tests an operator can run on site that decide whether the unit ships.

| Category | What you prove |
| --- | --- |
| Mechanical | Structure, one lift with five drone slots, fifteen carousel indexes, doors, interlocks |
| Power | Cold start, inventory of 5 drones / 15 packs, clean restart |
| Each drone | Identity, health, deploy, short flight, camera, store |
| Batteries | Inventory, auto-swap, handling from every slot, charging, low-pack no-go |
| Missions | One corridor, one viewpoint, return-to-hive, mission report |
| Landing | Precision land each drone; alignment for storage and swap |
| Fleet | Sequential deploy of all five |
| SkyCommand | Links and live video |
| Ground safety | Emergency stop and recovery |
| Close-out | Full fleet cycle and final inspection |

Not in this subset (leave them on the engineering plan): HITL/SITL fault injection, GNSS-denied, and advanced in-flight command modes.

## Field use

1. Sign in with a `@tective.nl` account.
2. Start a new SkyHive and enter serial, site, crew and software.
3. Complete the briefing before the first flight.
4. Walk tests in order. Ground tests can run first; airborne tests warn until briefing is ticked.
5. Mark each of the five drones and fifteen battery positions as you go.
6. Sign off, export JSON, and print the report.

N/A still needs an engineering reason in the notes. Do not fly a blocked or failed aircraft to “see if it recovers.”
