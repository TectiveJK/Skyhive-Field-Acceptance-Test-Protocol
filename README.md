# SkyHive Field Acceptance

iPad field checklist for proving a **new-build SkyHive** is ready to sell.

Repository: [github.com/TectiveJK/Skyhive-Field-Acceptance-Test-Protocol](https://github.com/TectiveJK/Skyhive-Field-Acceptance-Test-Protocol)

One hive, **five drones**, **fifteen batteries**. Each test tells the operator what to do, the expected procedure, and the expected result, then records Pass / Fail / Blocked / N/A.

Access is limited to **Tective SSO**. Only Google or Microsoft accounts whose email ends in `@tective.nl` can sign in. Every other address is refused.

## Open the app

Field iPad: [https://skyhive-field-acceptance.apps.grok.bot](https://skyhive-field-acceptance.apps.grok.bot)

Sign in with your `@tective.nl` Google or Microsoft account, then **Share → Add to Home Screen**. Records stay in that iPad’s browser.

## Run locally

```bash
git clone https://github.com/TectiveJK/Skyhive-Field-Acceptance-Test-Protocol.git
cd Skyhive-Field-Acceptance-Test-Protocol
npm install
npm run dev
```

Open [http://127.0.0.1:4317](http://127.0.0.1:4317).

With no SSO secrets on this machine, the login screen offers a **sample `@tective.nl` operator** so you can walk the checklist. The published app never uses that sample path.

## Tective SSO

The live app needs these secrets in Cursor (Publish settings → Secrets). Do not put them in the repo or in chat.

| Secret | Used for |
| --- | --- |
| `AUTH_SECRET` | Session signing. Use a long random string. |
| `AUTH_GOOGLE_ID` | Google Cloud OAuth client ID |
| `AUTH_GOOGLE_SECRET` | Google Cloud OAuth client secret |
| `AUTH_MICROSOFT_ENTRA_ID_ID` | Microsoft Entra app (client) ID |
| `AUTH_MICROSOFT_ENTRA_ID_SECRET` | Microsoft Entra client secret |

You can enable Google, Microsoft, or both. After sign-in the app still checks that the email is `@tective.nl`.

Redirect URIs to register with the identity provider:

- `https://skyhive-field-acceptance.apps.grok.bot/api/auth/callback/google`
- `https://skyhive-field-acceptance.apps.grok.bot/api/auth/callback/microsoft-entra-id`
- `http://127.0.0.1:4317/api/auth/callback/google` (local)
- `http://127.0.0.1:4317/api/auth/callback/microsoft-entra-id` (local)

Optional: `AUTH_MICROSOFT_ENTRA_ID_ISSUER` if Tective uses a specific Entra tenant (`https://login.microsoftonline.com/<tenant-id>/v2.0`). The default accepts work accounts and then applies the `@tective.nl` check.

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
