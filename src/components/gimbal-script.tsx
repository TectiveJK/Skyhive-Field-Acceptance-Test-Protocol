export function GimbalScriptPanel() {
  return (
    <section className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-navy/10">
      <p className="text-xs font-semibold tracking-[0.16em] text-navy/50 uppercase">
        Planned automation
      </p>
      <h2 className="mt-1 font-heading text-lg font-semibold text-navy">
        Gimbal vibration script
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-navy/80">
        Jeroen’s script will measure gimbal vibration on this aircraft. It
        returns a pass or fail. Until it is issued, keep the visual
        stabilization check and write “script not issued yet” in Actual result
        / notes.
      </p>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className="rounded-2xl bg-paper px-4 py-3 ring-1 ring-navy/10">
          <p className="font-heading font-semibold text-navy">How to review</p>
          <p className="mt-1 text-sm leading-relaxed text-navy/80">
            Open the script output for this drone. Pass = vibration inside the
            limit. Fail = stop that drone. Do not accept a blank, crashed or
            incomplete run.
          </p>
        </div>
        <div className="rounded-2xl bg-paper px-4 py-3 ring-1 ring-navy/10">
          <p className="font-heading font-semibold text-navy">How to record</p>
          <p className="mt-1 text-sm leading-relaxed text-navy/80">
            Mark this drone Pass or Fail on the five-drone row to match the
            script. Paste the script line in Actual result / notes. Take a
            photo of the script screen.
          </p>
        </div>
      </div>
    </section>
  )
}
