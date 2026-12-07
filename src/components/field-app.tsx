"use client"

/* eslint-disable react-hooks/set-state-in-effect -- sessions hydrate from localStorage after mount */
import { useEffect, useState, type ReactNode } from "react"
import { EditableProtocolSection } from "@/components/editable-protocol-section"
import { HiveDebianPanel } from "@/components/hive-debian-panel"
import { HiveUiPanel } from "@/components/hive-ui-panel"
import { GimbalScriptPanel } from "@/components/gimbal-script"
import { GnssDeniedPanel } from "@/components/gnss-denied-panel"
import { PropellerOrientationDiagram } from "@/components/propeller-orientation"
import { TrailerPeripherals } from "@/components/trailer-peripherals"
import { RegenPanel } from "@/components/regen-panel"
import { TestPhotos } from "@/components/test-photos"
import {
  ArrowLeft,
  ClipboardCheck,
  Download,
  MapPin,
  Plane,
  Plus,
  Printer,
  ShieldAlert,
  Trash2,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { SignOutButton } from "@/components/sign-out-button"
import { TectiveLogo } from "@/components/tective-logo"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Checkbox } from "@/components/ui/checkbox"
import { DroneResultRow, PositionGrid } from "@/components/position-grid"
import { ResultPad } from "@/components/result-pad"
import { StatusChip } from "@/components/status-chip"
import {
  acceptanceBlockers,
  applyAcceptanceGate,
  batteryCoverage,
  briefingComplete,
  canAccept,
  createSession,
  progress,
  sellReady,
  touch,
  withHiveSerial,
} from "@/lib/session"
import {
  linesToList,
  loadProtocolEdits,
  resolveTest,
  saveProtocolEdits,
  type ProtocolEdits,
} from "@/lib/protocol-edits"
import {
  dropReport,
  fetchReport,
  fetchReports,
  mergeReports,
  pushReport,
} from "@/lib/report-archive"
import { exportReportPdf } from "@/lib/report-pdf"
import { exportSession, loadSessions, saveSessions, upsertSession } from "@/lib/storage"
import { BRIEFING_ITEMS, CATEGORIES, PROTOCOL, TESTS } from "@/lib/tests"
import type { Operator, ResultStatus, Session, TestPhoto, View } from "@/lib/types"

type ArchiveState =
  | { kind: "loading" }
  | { kind: "central" }
  | { kind: "sample" }
  | { kind: "offline"; detail: string }

export function FieldApp({ operator }: { operator: Operator }) {
  const [ready, setReady] = useState(false)
  const [sessions, setSessions] = useState<Session[]>([])
  const [activeId, setActiveId] = useState<string | null>(null)
  const [view, setView] = useState<View>({ name: "home" })
  const [archive, setArchive] = useState<ArchiveState>({ kind: "loading" })

  useEffect(() => {
    let cancelled = false
    async function hydrate() {
      const local = loadSessions()
      if (!cancelled) {
        setSessions(local)
        setReady(true)
      }
      const remote = await fetchReports()
      if (cancelled) return
      if ("error" in remote) {
        setArchive({ kind: "offline", detail: remote.error })
        return
      }
      const merged = mergeReports(local, remote)
      setSessions(merged.sessions)
      saveSessions(merged.sessions)
      setArchive({ kind: operator.sample ? "sample" : "central" })
      for (const item of merged.toUpload) {
        const ok = await pushReport(item)
        if (!ok && !cancelled) {
          setArchive({
            kind: "offline",
            detail: "Could not copy a local record into the Tective archive.",
          })
        }
      }
    }
    void hydrate()
    return () => {
      cancelled = true
    }
  }, [operator.sample])

  const session = sessions.find((item) => item.id === activeId) ?? null

  function persist(nextSession: Session): boolean {
    const updated = applyAcceptanceGate(
      touch({ ...nextSession, savedBy: operator.email })
    )
    const next = upsertSession(sessions, updated)
    const saved = saveSessions(next)
    if (!saved.ok) {
      window.alert(saved.reason)
      return false
    }
    setSessions(next)
    setActiveId(updated.id)
    void pushReport(updated).then((ok) => {
      if (!ok) {
        setArchive({
          kind: "offline",
          detail: "Saved on this device. The Tective archive could not be reached.",
        })
      } else if (archive.kind === "offline") {
        setArchive({ kind: operator.sample ? "sample" : "central" })
      }
    })
    return true
  }

  function startNew() {
    const created = createSession()
    persist(created)
    setView({ name: "unit" })
  }

  function openSession(id: string) {
    setActiveId(id)
    setView({ name: "tests" })
    void fetchReport(id).then((fresh) => {
      if (!fresh) return
      setSessions((current) => {
        const next = upsertSession(current, fresh)
        saveSessions(next)
        return next
      })
    })
  }

  function removeSession(id: string) {
    const next = sessions.filter((item) => item.id !== id)
    const saved = saveSessions(next)
    if (!saved.ok) {
      window.alert(saved.reason)
      return
    }
    setSessions(next)
    void dropReport(id)
    if (activeId === id) {
      setActiveId(null)
      setView({ name: "home" })
    }
  }

  if (!ready) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-paper text-navy">
        Loading field records…
      </div>
    )
  }

  if (!session || view.name === "home") {
    return (
      <HomeScreen
        operator={operator}
        sessions={sessions}
        archive={archive}
        onStart={startNew}
        onOpen={openSession}
        onRemove={removeSession}
      />
    )
  }

  return (
    <SessionShell
      session={session}
      view={view}
      onView={setView}
      onHome={() => {
        setView({ name: "home" })
        setActiveId(null)
      }}
    >
      {view.name === "unit" && (
        <UnitScreen session={session} onChange={persist} onNext={() => setView({ name: "briefing" })} />
      )}
      {view.name === "briefing" && (
        <BriefingScreen
          session={session}
          onChange={persist}
          onNext={() => setView({ name: "tests" })}
        />
      )}
      {view.name === "tests" && (
        <TestsScreen
          session={session}
          onOpen={(testId) => setView({ name: "test", testId })}
        />
      )}
      {view.name === "test" && (
        <TestScreen
          session={session}
          testId={view.testId}
          onChange={persist}
          onBack={() => setView({ name: "tests" })}
          onNext={(testId) => setView({ name: "test", testId })}
        />
      )}
      {view.name === "signoff" && (
        <SignoffScreen session={session} onChange={persist} onReport={() => setView({ name: "report" })} />
      )}
      {view.name === "report" && (
        <ReportScreen session={session} onBack={() => setView({ name: "signoff" })} />
      )}
    </SessionShell>
  )
}

function ArchiveBanner({ archive }: { archive: ArchiveState }) {
  if (archive.kind === "loading") {
    return (
      <p className="rounded-2xl bg-white px-4 py-3 text-sm text-muted-foreground shadow-sm ring-1 ring-navy/10">
        Opening the Tective archive…
      </p>
    )
  }
  if (archive.kind === "offline") {
    return (
      <p className="rounded-2xl bg-blocked-soft px-4 py-3 text-sm text-blocked">
        {archive.detail} This device still has a local copy. Sign in on another
        computer after the link is back to see shared reports.
      </p>
    )
  }
  if (archive.kind === "sample") {
    return (
      <p className="rounded-2xl bg-white px-4 py-3 text-sm text-navy/80 shadow-sm ring-1 ring-navy/10">
        Sample archive on this computer. After publish, signed-in @tective.nl
        accounts share one report list across devices.
      </p>
    )
  }
  return (
    <p className="rounded-2xl bg-white px-4 py-3 text-sm text-navy/80 shadow-sm ring-1 ring-navy/10">
      Tective archive — engineering and management can open these reports from any
      signed-in @tective.nl device. This app keeps a copy if the network drops.
    </p>
  )
}

function HomeScreen({
  operator,
  sessions,
  archive,
  onStart,
  onOpen,
  onRemove,
}: {
  operator: Operator
  sessions: Session[]
  archive: ArchiveState
  onStart: () => void
  onOpen: (id: string) => void
  onRemove: (id: string) => void
}) {
  return (
    <div className="min-h-dvh bg-paper pb-10">
      <header className="bg-navy px-5 pb-10 pt-[max(1.5rem,env(safe-area-inset-top))] text-white">
        <div className="mx-auto max-w-3xl">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <TectiveLogo size={52} />
            <p className="text-xs font-semibold tracking-[0.22em] text-white/60 uppercase">
              Tective · Quality
            </p>
          </div>
          <div className="text-right">
            <p className="max-w-[16rem] truncate text-xs text-white/80">{operator.email}</p>
            <SignOutButton className="h-auto px-0 text-xs text-white/70 hover:bg-transparent hover:text-white" />
          </div>
        </div>
        {operator.sample ? (
          <p className="mt-3 rounded-xl bg-white/10 px-3 py-2 text-xs text-white/80">
            Sample Tective sign-in for this local copy. Published field use needs a real
            @tective.nl Google account.
          </p>
        ) : null}
        <h1 className="mt-3 max-w-xl font-heading text-3xl leading-tight font-semibold tracking-tight sm:text-4xl">
          SkyHive field acceptance
        </h1>
        <p className="mt-3 max-w-lg text-base text-white/75">
          Sell-readiness tests for a new-build hive: five drones, a fifteen-battery carousel, and the missions a customer will actually run.
        </p>
        <div className="mt-6 flex flex-wrap gap-2 text-sm text-white/80">
          <span className="rounded-full bg-white/10 px-3 py-1">{TESTS.length} field tests</span>
          <span className="rounded-full bg-white/10 px-3 py-1">5 drones</span>
          <span className="rounded-full bg-white/10 px-3 py-1">15 batteries</span>
          <span className="rounded-full bg-white/10 px-3 py-1">{PROTOCOL.duration}</span>
        </div>
        <Button
          className="mt-8 h-14 w-full max-w-sm rounded-2xl bg-white text-base text-navy hover:bg-white/90"
          onClick={onStart}
        >
          <Plus className="size-5" />
          Start a new SkyHive
        </Button>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-5 pt-6">
        <ArchiveBanner archive={archive} />
        {sessions.length === 0 ? (
          <div className="mt-4 rounded-3xl border border-dashed border-navy/20 bg-white p-8 text-center">
            <ClipboardCheck className="mx-auto size-10 text-navy/40" />
            <p className="mt-3 font-medium text-navy">No units in the archive yet</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Start a record, walk the hive, and tick tests as you complete them.
              Engineering and management can open it from any signed-in Tective device.
            </p>
          </div>
        ) : (
          <ul className="mt-4 space-y-3">
            {sessions.map((item) => {
              const stats = progress(item)
              const ready = sellReady(item)
              const disposition =
                item.signoff.disposition === "accepted"
                  ? "Accepted"
                  : item.signoff.disposition === "rejected"
                    ? "Rejected"
                    : item.signoff.disposition === "pending"
                      ? "Pending retest"
                      : ready.ready
                        ? "Ready to accept"
                        : "Not accepted"
              return (
                <li key={item.id}>
                  <div className="flex items-stretch overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-navy/10">
                    <button
                      type="button"
                      onClick={() => onOpen(item.id)}
                      className="flex min-h-24 flex-1 touch-manipulation flex-col items-start px-5 py-4 text-left"
                    >
                      <span className="font-heading text-lg font-semibold text-navy">
                        {item.hiveSerial || "Unserialised hive"}
                      </span>
                      <span className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-sm text-muted-foreground">
                        <span>{item.testDate || "No date"}</span>
                        <span>{item.location || "No location"}</span>
                        <span>
                          {stats.done}/{stats.total} tests · {stats.passed} pass
                        </span>
                        <span className={ready.ready ? "text-navy" : "text-fail"}>
                          {disposition}
                        </span>
                        {item.savedBy ? <span>Saved by {item.savedBy}</span> : null}
                      </span>
                    </button>
                    <button
                      type="button"
                      aria-label="Delete record"
                      className="touch-manipulation px-4 text-fail"
                      onClick={() => {
                        if (
                          confirm(
                            "Delete this SkyHive record from the Tective archive? Engineering will no longer see it on other devices."
                          )
                        ) {
                          onRemove(item.id)
                        }
                      }}
                    >
                      <Trash2 className="size-5" />
                    </button>
                  </div>
                </li>
              )
            })}
          </ul>
        )}

        <aside className="mt-8 rounded-3xl bg-navy/5 p-5 text-sm leading-relaxed text-navy/80">
          <p className="font-semibold text-navy">What this subset covers</p>
          <p className="mt-2">
            The full Tective protocol has 63 scenarios. This app keeps the tests that prove a new hive is fit to sell: mechanics, package completeness, starting the ReGen, power, propeller orientation on each drone, flights, battery swap, a corridor and a viewpoint job, a GNSS-denied corridor, and close-out.
          </p>
          <p className="mt-2">
            It does not include HITL/SITL fault injection or advanced in-flight command modes. Those stay on the engineering plan.
          </p>
        </aside>
      </main>
    </div>
  )
}

function SessionShell({
  session,
  view,
  onView,
  onHome,
  children,
}: {
  session: Session
  view: View
  onView: (view: View) => void
  onHome: () => void
  children: ReactNode
}) {
  const stats = progress(session)
  const hideNav = view.name === "report"

  return (
    <div className="min-h-dvh bg-paper">
      <header className="sticky top-0 z-20 border-b border-navy/10 bg-navy pt-[env(safe-area-inset-top)] text-white">
        <div className="mx-auto flex max-w-4xl items-center gap-3 px-4 py-3">
          <Button
            variant="ghost"
            size="icon-lg"
            className="text-white hover:bg-white/10 hover:text-white"
            onClick={() => {
              if (view.name === "test") onView({ name: "tests" })
              else if (view.name === "report") onView({ name: "signoff" })
              else onHome()
            }}
          >
            <ArrowLeft className="size-5" />
          </Button>
          <TectiveLogo size={28} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs tracking-[0.18em] text-white/60 uppercase">
              {session.hiveSerial || "New SkyHive"}
            </p>
            <p className="truncate font-heading text-base font-semibold">
              {headerTitle(view)}
            </p>
          </div>
          <div className="text-right">
            <p className="font-mono text-lg font-semibold tabular-nums">
              {stats.done}/{stats.total}
            </p>
            <p className="text-[11px] text-white/60">tests closed</p>
          </div>
        </div>
        <div className="h-1 bg-white/10">
          <div
            className="h-full bg-pass transition-all"
            style={{ width: `${stats.percent}%` }}
          />
        </div>
      </header>

      <div className={hideNav ? "pb-8" : "pb-28"}>{children}</div>

      {!hideNav && (
        <nav className="fixed inset-x-0 bottom-0 z-20 border-t border-navy/10 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur">
          <div className="mx-auto grid max-w-4xl grid-cols-3">
            <NavButton
              label="Unit"
              active={view.name === "unit" || view.name === "briefing"}
              onClick={() => onView({ name: "unit" })}
            />
            <NavButton
              label="Tests"
              active={view.name === "tests"}
              onClick={() => onView({ name: "tests" })}
            />
            <NavButton
              label="Sign-off"
              active={view.name === "signoff"}
              onClick={() => onView({ name: "signoff" })}
            />
          </div>
        </nav>
      )}
    </div>
  )
}

function NavButton({
  label,
  active,
  onClick,
}: {
  label: string
  active: boolean
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`min-h-14 touch-manipulation text-sm font-semibold ${
        active ? "text-navy" : "text-muted-foreground"
      }`}
    >
      {label}
    </button>
  )
}

function headerTitle(view: View) {
  if (view.name === "unit") return "Unit record"
  if (view.name === "briefing") return "Field briefing"
  if (view.name === "tests") return "Test list"
  if (view.name === "test") {
    const test = TESTS.find((item) => item.id === view.testId)
    return test ? `${test.id} · ${test.title}` : "Test"
  }
  if (view.name === "signoff") return "Acceptance sign-off"
  if (view.name === "report") return "Field report"
  return "SkyHive"
}

function Field({
  label,
  children,
}: {
  label: string
  children: ReactNode
}) {
  return (
    <label className="grid gap-1.5">
      <span className="text-sm font-medium text-navy">{label}</span>
      {children}
    </label>
  )
}

function UnitScreen({
  session,
  onChange,
  onNext,
}: {
  session: Session
  onChange: (session: Session) => void
  onNext: () => void
}) {
  function patch<K extends keyof Session>(key: K, value: Session[K]) {
    onChange({ ...session, [key]: value })
  }

  return (
    <main className="mx-auto max-w-3xl space-y-4 px-4 py-5">
      <p className="text-sm text-muted-foreground">
        Fill this before you walk the hive. It becomes the header of the acceptance record.
      </p>
      <div className="grid gap-4 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-navy/10">
        <Field label="SkyHive serial number">
          <Input
            className="h-12"
            value={session.hiveSerial}
            onChange={(event) => onChange(withHiveSerial(session, event.target.value))}
            placeholder="e.g. SH-024-014"
          />
        </Field>
        <Field label="Hive IP">
          <Input
            className="h-12"
            value={session.hiveIp ?? ""}
            inputMode="decimal"
            autoCapitalize="off"
            autoCorrect="off"
            onChange={(event) => patch("hiveIp", event.target.value)}
            placeholder="192.168.0.50"
          />
        </Field>
        <Field label="ReGen IP">
          <Input
            className="h-12"
            value={session.regenIp ?? ""}
            inputMode="decimal"
            autoCapitalize="off"
            autoCorrect="off"
            onChange={(event) => patch("regenIp", event.target.value)}
            placeholder="10.0.2.34"
          />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Test date">
            <Input
              className="h-12"
              type="date"
              value={session.testDate}
              onChange={(event) => patch("testDate", event.target.value)}
            />
          </Field>
          <Field label="Location">
            <Input
              className="h-12"
              value={session.location}
              onChange={(event) => patch("location", event.target.value)}
              placeholder="Site / airfield"
            />
          </Field>
        </div>
        <Field label="Field test engineer">
          <Input
            className="h-12"
            value={session.engineer}
            onChange={(event) => patch("engineer", event.target.value)}
          />
        </Field>
        <Field label="Crew">
          <Input
            className="h-12"
            value={session.crew}
            onChange={(event) => patch("crew", event.target.value)}
            placeholder="Pilot, observer, hive operator"
          />
        </Field>
        <Field label="SkyCommand / Hive software build">
          <Input
            className="h-12"
            value={session.skyCommandBuild}
            onChange={(event) => patch("skyCommandBuild", event.target.value)}
          />
        </Field>
        <Field label="Drone firmware / configuration">
          <Input
            className="h-12"
            value={session.droneFirmware}
            onChange={(event) => patch("droneFirmware", event.target.value)}
          />
        </Field>
        <Field label="Approved test plan / limits">
          <Input
            className="h-12"
            value={session.approvedPlan}
            onChange={(event) => patch("approvedPlan", event.target.value)}
          />
        </Field>
        <Field label="Weather / operating conditions">
          <Textarea
            className="min-h-24"
            value={session.weather}
            onChange={(event) => patch("weather", event.target.value)}
            placeholder="Wind, visibility, temperature, precipitation"
          />
        </Field>
      </div>
      <Button className="h-14 w-full rounded-2xl text-base" onClick={onNext}>
        Continue to field briefing
      </Button>
    </main>
  )
}

function BriefingScreen({
  session,
  onChange,
  onNext,
}: {
  session: Session
  onChange: (session: Session) => void
  onNext: () => void
}) {
  const done = briefingComplete(session)

  return (
    <main className="mx-auto max-w-3xl space-y-4 px-4 py-5">
      <p className="text-sm text-muted-foreground">
        Tick every item before the first airborne test. Ground inspections can start, but flight tests stay locked until this briefing is complete.
      </p>
      <ul className="space-y-3">
        {BRIEFING_ITEMS.map((item) => {
          const checked = session.briefing[item.key]
          return (
            <li key={item.key}>
              <label className="flex min-h-20 touch-manipulation items-start gap-4 rounded-3xl bg-white p-4 shadow-sm ring-1 ring-navy/10">
                <Checkbox
                  checked={checked}
                  className="mt-1 size-7"
                  onCheckedChange={(value) =>
                    onChange({
                      ...session,
                      briefing: { ...session.briefing, [item.key]: value === true },
                    })
                  }
                />
                <span>
                  <span className="block font-semibold text-navy">{item.title}</span>
                  <span className="mt-1 block text-sm text-muted-foreground">
                    {item.detail}
                  </span>
                </span>
              </label>
            </li>
          )
        })}
      </ul>
      <Button className="h-14 w-full rounded-2xl text-base" disabled={!done} onClick={onNext}>
        {done ? "Open the test list" : "Tick every briefing item"}
      </Button>
    </main>
  )
}

function TestsScreen({
  session,
  onOpen,
}: {
  session: Session
  onOpen: (testId: string) => void
}) {
  const briefed = briefingComplete(session)
  const grouped = CATEGORIES.map((category) => ({
    ...category,
    tests: TESTS.filter((test) => test.categoryId === category.id),
  }))

  return (
    <main className="mx-auto max-w-3xl space-y-6 px-4 py-5">
      {!briefed && (
        <div className="flex items-start gap-3 rounded-2xl bg-blocked-soft p-4 text-sm text-blocked">
          <ShieldAlert className="mt-0.5 size-5 shrink-0" />
          <p>
            Field briefing is incomplete. You can run ground tests. Airborne tests will warn until the briefing is ticked.
          </p>
        </div>
      )}
      {grouped.filter((category) => category.tests.length > 0).map((category) => {
        const closed = category.tests.filter(
          (test) => session.tests[test.id]?.status
        ).length
        return (
          <section key={category.id}>
            <div className="mb-2 flex items-end justify-between gap-3">
              <div>
                <h2 className="font-heading text-lg font-semibold text-navy">
                  {category.title}
                </h2>
                <p className="text-sm text-muted-foreground">{category.summary}</p>
              </div>
              <p className="font-mono text-sm text-navy/60">
                {closed}/{category.tests.length}
              </p>
            </div>
            <ul className="space-y-2">
              {category.tests.map((test) => {
                const result = session.tests[test.id]
                return (
                  <li key={test.id}>
                    <button
                      type="button"
                      onClick={() => onOpen(test.id)}
                      className="flex w-full min-h-20 touch-manipulation items-center gap-3 rounded-2xl bg-white px-4 py-3 text-left shadow-sm ring-1 ring-navy/10"
                    >
                      <span className="w-16 shrink-0 font-mono text-xs font-semibold text-navy/70">
                        {test.id}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-medium text-navy">{test.title}</span>
                        <span className="block text-xs text-muted-foreground">
                          {test.duration}
                          {test.phase === "airborne" ? " · airborne" : ""}
                        </span>
                      </span>
                      <StatusChip status={result?.status ?? null} />
                    </button>
                  </li>
                )
              })}
            </ul>
          </section>
        )
      })}
    </main>
  )
}

function TestScreen({
  session,
  testId,
  onChange,
  onBack,
  onNext,
}: {
  session: Session
  testId: string
  onChange: (session: Session) => boolean
  onBack: () => void
  onNext: (testId: string) => void
}) {
  const base = TESTS.find((item) => item.id === testId)
  const index = TESTS.findIndex((item) => item.id === testId)
  const next = TESTS[index + 1]
  const result = session.tests[testId]
  const briefed = briefingComplete(session)
  const [edits, setEdits] = useState<ProtocolEdits>({})
  const [section, setSection] = useState<
    null | "why" | "does" | "procedure" | "result"
  >(null)
  const [whyDraft, setWhyDraft] = useState("")
  const [descriptionDraft, setDescriptionDraft] = useState("")
  const [doesDraft, setDoesDraft] = useState("")
  const [procedureDraft, setProcedureDraft] = useState("")
  const [resultDraft, setResultDraft] = useState("")

  useEffect(() => {
    setEdits(loadProtocolEdits())
    setSection(null)
  }, [testId])

  const test = base ? resolveTest(base, edits) : undefined
  const hideProcedureAndResult = testId === "SI-10"

  function patchCopy(patch: ProtocolEdits[string]) {
    if (!base) return
    const nextEdits = {
      ...edits,
      [base.id]: { ...edits[base.id], ...patch },
    }
    setEdits(nextEdits)
    saveProtocolEdits(nextEdits)
    setSection(null)
  }

  if (!base || !test || !result) {
    return (
      <main className="p-6">
        <p>Unknown test.</p>
        <Button onClick={onBack}>Back</Button>
      </main>
    )
  }

  function setStatus(status: ResultStatus | null) {
    onChange({
      ...session,
      tests: {
        ...session.tests,
        [testId]: {
          ...result,
          status,
          completedAt: status ? new Date().toISOString() : null,
        },
      },
    })
  }

  function setNotes(notes: string) {
    onChange({
      ...session,
      tests: { ...session.tests, [testId]: { ...result, notes } },
    })
  }

  function setEvidence(evidence: string) {
    onChange({
      ...session,
      tests: { ...session.tests, [testId]: { ...result, evidence } },
    })
  }

  function setDroneResult(droneId: string, id: string, status: ResultStatus | null) {
    const drones = session.drones.map((drone) =>
      drone.id === droneId
        ? { ...drone, results: { ...drone.results, [id]: status } }
        : drone
    )
    const rolled = rollupDroneTest({ ...session, drones }, id)
    onChange(rolled)
  }

  function setLift(position: number, status: ResultStatus | null) {
    const liftPositions = session.liftPositions.map((item) =>
      item.position === position ? { ...item, result: status } : item
    )
    const nextSession = { ...session, liftPositions }
    nextSession.tests = {
      ...nextSession.tests,
      "PHY-02": {
        ...nextSession.tests["PHY-02"],
        status: rollupPositions(liftPositions),
        completedAt: rollupPositions(liftPositions)
          ? new Date().toISOString()
          : nextSession.tests["PHY-02"].completedAt,
      },
    }
    onChange(nextSession)
  }

  function setCarousel(position: number, status: ResultStatus | null) {
    const carouselPositions = session.carouselPositions.map((item) =>
      item.position === position ? { ...item, result: status } : item
    )
    const nextSession = { ...session, carouselPositions }
    nextSession.tests = {
      ...nextSession.tests,
      "PHY-03": {
        ...nextSession.tests["PHY-03"],
        status: rollupPositions(carouselPositions),
        completedAt: rollupPositions(carouselPositions)
          ? new Date().toISOString()
          : nextSession.tests["PHY-03"].completedAt,
      },
    }
    onChange(nextSession)
  }

  return (
    <main className="mx-auto max-w-3xl space-y-5 px-4 py-5">
      {test.phase === "airborne" && !briefed && (
        <div className="rounded-2xl bg-fail-soft p-4 text-sm text-fail">
          Briefing is not complete. Do not fly this test until the field briefing is ticked.
        </div>
      )}
      {(test.id === "PHY-02" || test.id === "PHY-03" || test.id === "PHY-04") &&
        !session.hiveUi?.calibrated && (
          <div className="rounded-2xl bg-blocked-soft p-4 text-sm text-blocked">
            Calibrate the hive on Open hive UI first. Lift, carousel and battery hatch
            stay closed until every part is green.
            <button
              type="button"
              className="mt-2 block font-semibold underline"
              onClick={() => onNext("PHY-UI")}
            >
              Open hive UI
            </button>
          </div>
        )}

      <EditableProtocolSection
        title="Why this test"
        titleClassName="text-xs font-semibold tracking-[0.18em] text-navy/50 uppercase"
        editing={section === "why"}
        onEdit={() => {
          setWhyDraft(test.why)
          setDescriptionDraft(test.description)
          setSection("why")
        }}
        onCancel={() => setSection(null)}
        onSave={() =>
          patchCopy({
            why: whyDraft.trim() || test.why,
            description: descriptionDraft.trim() || test.description,
          })
        }
        onRestore={() => {
          setWhyDraft(base.why)
          setDescriptionDraft(base.description)
          patchCopy({ why: base.why, description: base.description })
        }}
        editor={
          <>
            <Textarea
              className="min-h-24"
              value={whyDraft}
              onChange={(event) => setWhyDraft(event.target.value)}
              placeholder="Why this test"
            />
            <Textarea
              className="min-h-24"
              value={descriptionDraft}
              onChange={(event) => setDescriptionDraft(event.target.value)}
              placeholder="What to confirm"
            />
          </>
        }
      >
        <p className="mt-2 text-base leading-relaxed text-navy">{test.why}</p>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          {test.description}
        </p>
      </EditableProtocolSection>

      {test.id === "DRN-01" ? <PropellerOrientationDiagram /> : null}
      {test.id === "DRN-05" ? <GimbalScriptPanel /> : null}
      {test.id === "PKG-01" ? <TrailerPeripherals /> : null}

      <EditableProtocolSection
        title="What you do"
        titleClassName="font-heading text-lg font-semibold text-navy"
        editing={section === "does"}
        onEdit={() => {
          setDoesDraft(test.operatorDoes.join("\n"))
          setSection("does")
        }}
        onCancel={() => setSection(null)}
        onSave={() =>
          patchCopy({
            operatorDoes: linesToList(doesDraft).length
              ? linesToList(doesDraft)
              : test.operatorDoes,
          })
        }
        onRestore={() => {
          setDoesDraft(base.operatorDoes.join("\n"))
          patchCopy({ operatorDoes: base.operatorDoes })
        }}
        editor={
          <Textarea
            className="min-h-40"
            value={doesDraft}
            onChange={(event) => setDoesDraft(event.target.value)}
            placeholder="One step per line"
          />
        }
      >
        <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-relaxed text-navy/90">
          {test.operatorDoes.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </EditableProtocolSection>

      {!hideProcedureAndResult && (
        <EditableProtocolSection
          title="Expected procedure"
          titleClassName="font-heading text-lg font-semibold text-navy"
          editing={section === "procedure"}
          onEdit={() => {
            setProcedureDraft(test.procedure.join("\n"))
            setSection("procedure")
          }}
          onCancel={() => setSection(null)}
          onSave={() =>
            patchCopy({
              procedure: linesToList(procedureDraft).length
                ? linesToList(procedureDraft)
                : test.procedure,
            })
          }
          onRestore={() => {
            setProcedureDraft(base.procedure.join("\n"))
            patchCopy({ procedure: base.procedure })
          }}
          editor={
            <Textarea
              className="min-h-40"
              value={procedureDraft}
              onChange={(event) => setProcedureDraft(event.target.value)}
              placeholder="One step per line"
            />
          }
        >
          <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-relaxed text-navy/90">
            {test.procedure.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </EditableProtocolSection>
      )}

      {!hideProcedureAndResult && (
        <EditableProtocolSection
          title="Expected result"
          titleClassName="font-heading text-lg font-semibold text-pass"
          sectionClassName="rounded-3xl border border-pass/30 bg-pass-soft p-5"
          editing={section === "result"}
          onEdit={() => {
            setResultDraft(test.expectedResult)
            setSection("result")
          }}
          onCancel={() => setSection(null)}
          onSave={() =>
            patchCopy({
              expectedResult: resultDraft.trim() || test.expectedResult,
            })
          }
          onRestore={() => {
            setResultDraft(base.expectedResult)
            patchCopy({ expectedResult: base.expectedResult })
          }}
          editor={
            <Textarea
              className="min-h-28 bg-white"
              value={resultDraft}
              onChange={(event) => setResultDraft(event.target.value)}
              placeholder="Expected result"
            />
          }
        >
          <p className="mt-2 text-sm leading-relaxed text-navy">
            {test.expectedResult}
          </p>
        </EditableProtocolSection>
      )}

      {test.id.startsWith("SI-") && (
        <section className="rounded-3xl bg-navy p-5 text-white">
          <p className="text-xs font-semibold tracking-[0.18em] text-white/55 uppercase">
            SkyHive pre-flight system inspection
          </p>
          <p className="mt-2 text-sm text-white/80">
            Name: {session.engineer.trim() || "—"} · Date: {session.testDate || "—"}
          </p>
          {test.id === "SI-10" ? (
            <label className="mt-4 grid gap-1.5">
              <span className="text-sm text-white/80">SkyHive serial number</span>
              <Input
                className="h-12 border-white/20 bg-white text-navy"
                value={session.hiveSerial}
                onChange={(event) =>
                  onChange(withHiveSerial(session, event.target.value))
                }
                placeholder="Serial from the plate"
              />
            </label>
          ) : null}
        </section>
      )}

      {test.id === "GEN-01" && (
        <RegenPanel session={session} onChange={onChange} />
      )}

      {test.id === "GNSS-01" && (
        <GnssDeniedPanel session={session} onChange={onChange} />
      )}

      {test.id === "COM-02" && (
        <HiveDebianPanel session={session} onChange={onChange} />
      )}

      {test.coverage === "hiveUi" && (
        <HiveUiPanel
          session={session}
          onChange={onChange}
          onOpenTest={onNext}
        />
      )}

      {test.coverage === "drones" && (
        <section className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-navy/10">
          <div className="mb-3 flex items-center gap-2">
            <Plane className="size-4 text-navy" />
            <h2 className="font-heading font-semibold text-navy">Mark each drone</h2>
          </div>
          <p className="mb-3 text-sm text-muted-foreground">
            Tap to cycle Open → Pass → Fail → Blocked. All five must pass for this test to pass.
          </p>
          <DroneResultRow
            testId={test.id}
            drones={session.drones.map((drone) => ({
              id: drone.id,
              result: drone.results[test.id] ?? null,
            }))}
            onChange={setDroneResult}
          />
        </section>
      )}

      {test.coverage === "lifts" && (
        <section className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-navy/10">
          <h2 className="mb-3 font-heading font-semibold text-navy">
            Five drone slots
          </h2>
          <PositionGrid items={session.liftPositions} onChange={setLift} />
        </section>
      )}

      {test.coverage === "carousel" && (
        <section className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-navy/10">
          <h2 className="mb-3 font-heading font-semibold text-navy">
            Fifteen carousel positions
          </h2>
          <PositionGrid items={session.carouselPositions} onChange={setCarousel} />
        </section>
      )}

      <TestPhotos
        photos={result.photos ?? []}
        onChange={(photos: TestPhoto[]) =>
          onChange({
            ...session,
            tests: {
              ...session.tests,
              [testId]: { ...result, photos },
            },
          })
        }
      />

      {test.id !== "SI-10" && (
        <section className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-navy/10">
          <h2 className="mb-3 font-heading font-semibold text-navy">Result</h2>
          <ResultPad value={result.status} onChange={setStatus} />
          <div className="mt-4 grid gap-3">
            <Field label="Evidence / defect ID">
              <Input
                className="h-12"
                value={result.evidence}
                onChange={(event) => setEvidence(event.target.value)}
                placeholder="Photo name, log ID, defect number"
              />
            </Field>
            <Field label="Actual result / notes">
              <Textarea
                className="min-h-28"
                value={result.notes}
                onChange={(event) => setNotes(event.target.value)}
                placeholder="What you saw. What you did. What failed."
              />
            </Field>
          </div>
        </section>
      )}

      <div className="grid grid-cols-2 gap-3">
        <Button variant="outline" className="h-14 rounded-2xl text-base" onClick={onBack}>
          Test list
        </Button>
        <Button
          className="h-14 rounded-2xl text-base"
          disabled={!next}
          onClick={() => next && onNext(next.id)}
        >
          Next test
        </Button>
      </div>
    </main>
  )
}

function rollupPositions(
  items: { result: ResultStatus | null }[]
): ResultStatus | null {
  if (items.some((item) => item.result === "fail")) return "fail"
  if (items.some((item) => item.result === null)) return null
  if (items.some((item) => item.result === "blocked")) return "blocked"
  if (items.every((item) => item.result === "pass")) return "pass"
  return "na"
}

function rollupDroneTest(session: Session, testId: string): Session {
  const results = session.drones.map((drone) => drone.results[testId] ?? null)
  const status = rollupPositions(results.map((result) => ({ result })))
  return {
    ...session,
    tests: {
      ...session.tests,
      [testId]: {
        ...session.tests[testId],
        status,
        completedAt: status ? new Date().toISOString() : session.tests[testId].completedAt,
      },
    },
  }
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-white px-3 py-3 text-center shadow-sm ring-1 ring-navy/10">
      <p className="font-mono text-lg font-semibold text-navy">{value}</p>
      <p className="text-xs text-muted-foreground">{label}</p>
    </div>
  )
}

function SignoffScreen({
  session,
  onChange,
  onReport,
}: {
  session: Session
  onChange: (session: Session) => void
  onReport: () => void
}) {
  const stats = progress(session)
  const batteries = batteryCoverage(session)
  const ready = sellReady(session)
  const sign = session.signoff
  const blockers = acceptanceBlockers(session)
  const acceptAllowed = canAccept(session)

  function toggle(key: keyof typeof sign, value: boolean) {
    if (key === "allMandatory" && value && !acceptAllowed) return
    onChange({ ...session, signoff: { ...sign, [key]: value } })
  }

  function setDisposition(disposition: NonNullable<typeof sign.disposition>) {
    if (disposition === "accepted" && !acceptAllowed) return
    onChange({ ...session, signoff: { ...sign, disposition } })
  }

  return (
    <main className="mx-auto max-w-3xl space-y-5 px-4 py-5">
      <section className="rounded-3xl bg-navy p-5 text-white">
        <p className="text-xs tracking-[0.18em] text-white/60 uppercase">
          Sell-readiness
        </p>
        <p className="mt-2 font-heading text-2xl font-semibold">
          {ready.ready
            ? "This record is complete"
            : ready.failed
              ? "Failed tests — not ready for sale"
              : ready.blocked
                ? "Blocked tests — not ready for sale"
                : "Still open — not ready for sale"}
        </p>
        <p className="mt-2 text-sm text-white/70">
          {stats.passed} pass · {stats.failed} fail · {stats.blocked} blocked · {stats.na} N/A · {stats.remaining} open
        </p>
        {!acceptAllowed ? (
          <p className="mt-3 text-sm text-blocked-soft">
            Final acceptance is locked until every mandatory test is a Pass or an
            N/A with an engineering reason. Fail, blocked, and open tests cannot
            be accepted.
          </p>
        ) : null}
      </section>

      {!acceptAllowed ? (
        <section className="rounded-3xl border border-fail/30 bg-fail-soft p-5">
          <h2 className="font-heading text-lg font-semibold text-fail">
            Acceptance blocked
          </h2>
          <p className="mt-1 text-sm text-navy/80">
            Close or pass these mandatory items before anyone can mark the unit
            accepted.
          </p>
          <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-navy">
            {blockers.slice(0, 8).map((item, index) => (
              <li key={`${item.testId ?? "general"}-${index}`}>{item.reason}</li>
            ))}
          </ul>
          {blockers.length > 8 ? (
            <p className="mt-2 text-sm text-navy/70">
              And {blockers.length - 8} more.
            </p>
          ) : null}
        </section>
      ) : null}

      <section className="grid grid-cols-2 gap-3">
        <Stat label="Lift slots passed" value={`${batteries.liftsPass}/5`} />
        <Stat label="Carousel passed" value={`${batteries.carouselPass}/15`} />
      </section>

      <section className="space-y-3 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-navy/10">
        <h2 className="font-heading text-lg font-semibold text-navy">
          Release review
        </h2>
        {[
          ["allMandatory", "All mandatory tests passed or N/A with an engineering reason"],
          ["allAssets", "All five drones and fifteen batteries verified"],
          ["safetyReviewed", "Safety evidence reviewed; no unresolved critical or major defects"],
          ["logsRecorded", "Flight logs, serials and software versions recorded"],
          ["engineeringApproval", "Engineering / quality approval completed"],
        ].map(([key, label]) => (
          <label key={key} className="flex items-start gap-3 text-sm">
            <Checkbox
              className="mt-0.5 size-6"
              checked={Boolean(sign[key as keyof typeof sign])}
              disabled={key === "allMandatory" && !acceptAllowed}
              onCheckedChange={(value) =>
                toggle(key as "allMandatory", value === true)
              }
            />
            <span>{label}</span>
          </label>
        ))}
        <Field label="Open defects / approved deviations">
          <Textarea
            className="min-h-24"
            value={sign.defects}
            onChange={(event) =>
              onChange({
                ...session,
                signoff: { ...sign, defects: event.target.value },
              })
            }
          />
        </Field>
        <div className="grid gap-3 sm:grid-cols-3">
          {(["accepted", "rejected", "pending"] as const).map((disposition) => (
            <Button
              key={disposition}
              variant={sign.disposition === disposition ? "default" : "outline"}
              className="h-12 rounded-xl capitalize"
              disabled={disposition === "accepted" && !acceptAllowed}
              title={
                disposition === "accepted" && !acceptAllowed
                  ? "Cannot accept while a mandatory test is failed, blocked, or still open"
                  : undefined
              }
              onClick={() => setDisposition(disposition)}
            >
              {disposition === "pending" ? "Pending retest" : disposition}
            </Button>
          ))}
          {!acceptAllowed ? (
            <p className="col-span-full text-sm text-fail">
              Accepted is unavailable until every mandatory test is a Pass or an
              N/A with notes. Use Rejected or Pending retest if the unit cannot
              ship.
            </p>
          ) : null}
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Field test engineer">
            <Input
              className="h-12"
              value={sign.engineerName}
              onChange={(event) =>
                onChange({
                  ...session,
                  signoff: { ...sign, engineerName: event.target.value },
                })
              }
            />
          </Field>
          <Field label="Engineer date">
            <Input
              className="h-12"
              type="date"
              value={sign.engineerDate}
              onChange={(event) =>
                onChange({
                  ...session,
                  signoff: { ...sign, engineerDate: event.target.value },
                })
              }
            />
          </Field>
          <Field label="Engineering / quality approval">
            <Input
              className="h-12"
              value={sign.approverName}
              onChange={(event) =>
                onChange({
                  ...session,
                  signoff: { ...sign, approverName: event.target.value },
                })
              }
            />
          </Field>
          <Field label="Approval date">
            <Input
              className="h-12"
              type="date"
              value={sign.approverDate}
              onChange={(event) =>
                onChange({
                  ...session,
                  signoff: { ...sign, approverDate: event.target.value },
                })
              }
            />
          </Field>
        </div>
      </section>

      <div className="grid gap-3 sm:grid-cols-2">
        <Button
          variant="outline"
          className="h-14 rounded-2xl text-base"
          onClick={() => exportSession(session)}
        >
          <Download className="size-4" />
          Export JSON
        </Button>
        <Button className="h-14 rounded-2xl text-base" onClick={onReport}>
          <Printer className="size-4" />
          Open printable report
        </Button>
      </div>
    </main>
  )
}

function ReportScreen({
  session,
  onBack,
}: {
  session: Session
  onBack: () => void
}) {
  const stats = progress(session)
  const [exporting, setExporting] = useState(false)

  async function downloadPdf() {
    if (exporting) return
    setExporting(true)
    try {
      await exportReportPdf(session)
    } catch (error) {
      console.error(error)
      window.alert("Could not save the PDF. Try again, or export JSON instead.")
    } finally {
      setExporting(false)
    }
  }

  return (
    <main className="mx-auto max-w-3xl space-y-5 px-4 py-5">
      <div className="flex gap-3">
        <Button variant="outline" className="h-12" onClick={onBack}>
          Back
        </Button>
        <Button className="h-12" disabled={exporting} onClick={() => void downloadPdf()}>
          <Download className="size-4" />
          {exporting ? "Saving PDF…" : "Export PDF"}
        </Button>
      </div>
      <article className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-navy/10 print:rounded-none print:shadow-none print:ring-0">
        <p className="text-xs tracking-[0.2em] text-navy/50 uppercase">
          Tective · SkyHive field acceptance
        </p>
        <h1 className="mt-2 font-heading text-3xl font-semibold text-navy">
          {session.hiveSerial || "Unserialised hive"}
        </h1>
        <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
          <span>{session.testDate}</span>
          <span className="inline-flex items-center gap-1">
            <MapPin className="size-3.5" />
            {session.location || "—"}
          </span>
          <span>{session.engineer || "—"}</span>
          <span>Hive IP: {session.hiveIp || "—"}</span>
          <span>ReGen IP: {session.regenIp || "—"}</span>
          <span>
            {session.hiveUi?.calibrated ? "Calibrated · all green" : "Not calibrated"}
          </span>
          <span>
            {session.regenSupply?.hivePoweredDirect &&
            session.regenSupply?.gensetChargedNoDiesel
              ? "ReGen supply: hive power + genset charge (no diesel)"
              : "ReGen supply checks incomplete"}
          </span>
        </p>
        <p className="mt-4 text-sm">
          {stats.passed} pass · {stats.failed} fail · {stats.blocked} blocked · {stats.na} N/A · {stats.remaining} open
        </p>
        <p className="mt-1 text-sm">
          Disposition: {session.signoff.disposition ?? "not set"}
        </p>
        <dl className="mt-4 grid gap-1 text-sm">
          <div>Software: {session.skyCommandBuild || "—"}</div>
          <div>Hive debian: {session.hiveDebPackage || "—"}</div>
          <div>Firmware: {session.droneFirmware || "—"}</div>
          <div>Weather: {session.weather || "—"}</div>
        </dl>
        <h2 className="mt-6 font-heading text-lg font-semibold">Tests</h2>
        <table className="mt-2 w-full text-left text-sm">
          <thead>
            <tr className="border-b">
              <th className="py-2">ID</th>
              <th>Title</th>
              <th>Result</th>
              <th>Notes</th>
            </tr>
          </thead>
          <tbody>
            {TESTS.map((test) => {
              const result = session.tests[test.id]
              return (
                <tr key={test.id} className="border-b border-navy/10 align-top">
                  <td className="py-2 font-mono text-xs">{test.id}</td>
                  <td className="py-2">{test.title}</td>
                  <td className="py-2 uppercase">{result?.status ?? "open"}</td>
                  <td className="py-2 text-muted-foreground">
                    {[
                      result?.evidence,
                      result?.notes,
                      result?.photos?.length
                        ? `${result.photos.length} photo${result.photos.length === 1 ? "" : "s"}`
                        : "",
                    ]
                      .filter(Boolean)
                      .join(" — ")}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
        {(session.gnssDenied ?? []).some(
          (flight) => flight.droneId.trim() || flight.result
        ) ? (
          <section className="mt-8">
            <h2 className="font-heading text-lg font-semibold">GNSS-01 flights</h2>
            <ul className="mt-2 space-y-3 text-sm">
              {(session.gnssDenied ?? []).map((flight, index) => (
                <li key={index} className="rounded-2xl bg-paper p-3">
                  <p className="font-semibold">
                    Flight {index + 1} · {flight.result ?? "open"} · {flight.droneId || "no drone"}
                  </p>
                  <p className="mt-1 text-muted-foreground">
                    Battery {flight.batteryId || "—"} · GNSS {flight.gnssStatus || "—"} ·{" "}
                    {flight.maxAltitude || "—"} · {flight.duration || "—"} · ULog{" "}
                    {flight.ulog || "—"}
                  </p>
                  <p className="mt-1 text-muted-foreground">
                    Mission {flight.missionComplete ? "complete" : "open"} · Return{" "}
                    {flight.returnToHive ? "yes" : "no"} · Landing{" "}
                    {flight.landingSuccess ? "yes" : "no"}
                  </p>
                  {flight.observations ? (
                    <p className="mt-1">{flight.observations}</p>
                  ) : null}
                </li>
              ))}
            </ul>
          </section>
        ) : null}
        {TESTS.some((test) => (session.tests[test.id]?.photos?.length ?? 0) > 0) ? (
          <section className="mt-8 space-y-5">
            <h2 className="font-heading text-lg font-semibold">Evidence photos</h2>
            {TESTS.map((test) => {
              const photos = session.tests[test.id]?.photos ?? []
              if (photos.length === 0) return null
              return (
                <div key={test.id}>
                  <h3 className="text-sm font-semibold text-navy">
                    {test.id} · {test.title}
                  </h3>
                  <ul className="mt-2 grid grid-cols-2 gap-3">
                    {photos.map((photo, index) => (
                      <li
                        key={photo.id}
                        className="overflow-hidden rounded-2xl bg-paper ring-1 ring-navy/10"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={photo.dataUrl}
                          alt={`${test.id} photo ${index + 1}`}
                          className="aspect-[4/3] w-full object-cover"
                        />
                        <p className="px-3 py-2 text-xs text-muted-foreground">
                          Photo {index + 1}
                          {photo.capturedAt
                            ? ` · ${photo.capturedAt.slice(0, 10)}`
                            : ""}
                        </p>
                      </li>
                    ))}
                  </ul>
                </div>
              )
            })}
          </section>
        ) : null}
        {session.signoff.defects ? (
          <p className="mt-6 text-sm">
            Defects: {session.signoff.defects}
          </p>
        ) : null}
        <p className="mt-8 text-sm">
          Engineer: {session.signoff.engineerName || "—"} · {session.signoff.engineerDate || "—"}
        </p>
        <p className="text-sm">
          Approval: {session.signoff.approverName || "—"} · {session.signoff.approverDate || "—"}
        </p>
      </article>
    </main>
  )
}

