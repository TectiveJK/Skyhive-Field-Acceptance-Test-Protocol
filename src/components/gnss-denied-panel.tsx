"use client"

import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { ResultPad } from "@/components/result-pad"
import {
  emptyGnssDenied,
  gnssDeniedComplete,
  gnssDeniedFlightProven,
  normalizeGnssDenied,
} from "@/lib/gnss-denied"
import type { GnssDeniedFlight, Session } from "@/lib/types"

export function GnssDeniedPanel({
  session,
  onChange,
}: {
  session: Session
  onChange: (session: Session) => boolean
}) {
  const flights = normalizeGnssDenied(session.gnssDenied)
  const bothProven = gnssDeniedComplete(flights)

  function patchFlight(index: number, next: Partial<GnssDeniedFlight>) {
    const gnssDenied = flights.map((flight, i) =>
      i === index ? { ...flight, ...next } : flight
    )
    onChange({ ...session, gnssDenied })
  }

  function reset() {
    onChange({ ...session, gnssDenied: emptyGnssDenied() })
  }

  return (
    <section className="space-y-4">
      <div className="rounded-3xl bg-navy p-5 text-white shadow-sm">
        <p className="text-xs font-semibold tracking-[0.18em] text-white/55 uppercase">
          Airborne · single drone
        </p>
        <h2 className="mt-2 font-heading text-2xl font-semibold">
          GNSS Denied corridor
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-white/75">
          MSN-01 is the GNSS-on corridor. This test is GNSS-denied only. One
          ReFly, a simple corridor, autonomous return and store. Two successful
          flights.
        </p>
      </div>

      <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-navy/10">
        <h2 className="font-heading text-lg font-semibold text-navy">
          Proposed settings
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Use the approved test plan if it differs. Altitude and duration are
          proposed settings, not universal safety limits.
        </p>
        <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-sm sm:grid-cols-4">
          <Param label="Drones" value="1" />
          <Param label="Mission" value="Simple corridor" />
          <Param label="Navigation" value="GNSS Denied" />
          <Param label="Take-off" value="Automated from hive" />
          <Param label="Altitude" value="100 m AGL*" />
          <Param label="Duration" value="About 3–5 min*" />
          <Param label="Landing" value="Autonomous hive" />
          <Param label="Repetitions" value="2 successful flights" />
        </dl>
      </div>

      {flights.map((flight, index) => (
        <FlightCard
          key={index}
          index={index}
          flight={flight}
          onChange={(next) => patchFlight(index, next)}
        />
      ))}

      <p
        className={`rounded-2xl px-4 py-3 text-sm ${
          bothProven
            ? "bg-pass-soft text-pass"
            : "bg-paper text-navy ring-1 ring-navy/10"
        }`}
      >
        {bothProven
          ? "Two successful GNSS-denied flights are recorded. Acceptance can close this test."
          : "Accepted will not close GNSS-01 as a pass until both flights have drone ID, GNSS status, mission complete, return, landing, a ULog name, and Pass."}
      </p>
      <button
        type="button"
        className="text-sm font-semibold text-navy underline"
        onClick={reset}
      >
        Reset both flights
      </button>
    </section>
  )
}

function Param({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs font-semibold tracking-[0.12em] text-navy/50 uppercase">
        {label}
      </dt>
      <dd className="mt-0.5 font-medium text-navy">{value}</dd>
    </div>
  )
}

function FlightCard({
  index,
  flight,
  onChange,
}: {
  index: number
  flight: GnssDeniedFlight
  onChange: (next: Partial<GnssDeniedFlight>) => void
}) {
  const proven = gnssDeniedFlightProven(flight)
  return (
    <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-navy/10">
      <div className="flex items-end justify-between gap-3">
        <h2 className="font-heading text-lg font-semibold text-navy">
          Flight {index + 1}
        </h2>
        <span
          className={`rounded-full px-3 py-1 text-xs font-semibold ${
            proven ? "bg-pass-soft text-pass" : "bg-paper text-navy/70"
          }`}
        >
          {proven ? "Recorded" : "Open"}
        </span>
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <label className="grid gap-1.5">
          <span className="text-sm font-medium text-navy">Drone ID</span>
          <Input
            className="h-12"
            value={flight.droneId}
            onChange={(event) => onChange({ droneId: event.target.value })}
            placeholder="D1 or airframe serial"
          />
        </label>
        <label className="grid gap-1.5">
          <span className="text-sm font-medium text-navy">Battery ID</span>
          <Input
            className="h-12"
            value={flight.batteryId}
            onChange={(event) => onChange({ batteryId: event.target.value })}
            placeholder="Pack ID"
          />
        </label>
        <label className="grid gap-1.5">
          <span className="text-sm font-medium text-navy">GNSS status</span>
          <Input
            className="h-12"
            value={flight.gnssStatus}
            onChange={(event) => onChange({ gnssStatus: event.target.value })}
            placeholder="Denied"
          />
        </label>
        <label className="grid gap-1.5">
          <span className="text-sm font-medium text-navy">Maximum altitude</span>
          <Input
            className="h-12"
            value={flight.maxAltitude}
            onChange={(event) => onChange({ maxAltitude: event.target.value })}
            placeholder="m AGL"
          />
        </label>
        <label className="grid gap-1.5">
          <span className="text-sm font-medium text-navy">Mission start</span>
          <Input
            className="h-12"
            type="datetime-local"
            value={flight.startTime}
            onChange={(event) => onChange({ startTime: event.target.value })}
          />
        </label>
        <label className="grid gap-1.5">
          <span className="text-sm font-medium text-navy">Mission end</span>
          <Input
            className="h-12"
            type="datetime-local"
            value={flight.endTime}
            onChange={(event) => onChange({ endTime: event.target.value })}
          />
        </label>
        <label className="grid gap-1.5">
          <span className="text-sm font-medium text-navy">Actual duration</span>
          <Input
            className="h-12"
            value={flight.duration}
            onChange={(event) => onChange({ duration: event.target.value })}
            placeholder="minutes"
          />
        </label>
        <label className="grid gap-1.5">
          <span className="text-sm font-medium text-navy">Flight log (ULog)</span>
          <Input
            className="h-12"
            value={flight.ulog}
            onChange={(event) => onChange({ ulog: event.target.value })}
            placeholder="ULog filename or ID"
          />
        </label>
      </div>
      <ul className="mt-4 space-y-2">
        <Tick
          checked={flight.missionComplete}
          title="Mission completed"
          detail="The corridor job finished as planned."
          onChange={(missionComplete) => onChange({ missionComplete })}
        />
        <Tick
          checked={flight.returnToHive}
          title="Return-to-Hive"
          detail="The drone started and completed return on its own."
          onChange={(returnToHive) => onChange({ returnToHive })}
        />
        <Tick
          checked={flight.landingSuccess}
          title="Landing success"
          detail="Autonomous landing and storage inside the hive."
          onChange={(landingSuccess) => onChange({ landingSuccess })}
        />
      </ul>
      <label className="mt-4 grid gap-1.5">
        <span className="text-sm font-medium text-navy">Operator observations</span>
        <Textarea
          className="min-h-24"
          value={flight.observations}
          onChange={(event) => onChange({ observations: event.target.value })}
          placeholder="Path accuracy, warnings, failsafes, anything off the plan"
        />
      </label>
      <div className="mt-4">
        <p className="mb-2 text-sm font-medium text-navy">This flight</p>
        <ResultPad
          value={flight.result}
          onChange={(result) => onChange({ result })}
        />
      </div>
    </div>
  )
}

function Tick({
  checked,
  title,
  detail,
  onChange,
}: {
  checked: boolean
  title: string
  detail: string
  onChange: (value: boolean) => void
}) {
  return (
    <li>
      <label className="flex min-h-16 touch-manipulation items-start gap-3 rounded-2xl bg-paper px-3 py-3 ring-1 ring-navy/10">
        <Checkbox
          checked={checked}
          className="mt-1 size-7"
          onCheckedChange={(value) => onChange(value === true)}
        />
        <span>
          <span className="block font-semibold text-navy">{title}</span>
          <span className="mt-0.5 block text-sm text-muted-foreground">{detail}</span>
        </span>
      </label>
    </li>
  )
}
