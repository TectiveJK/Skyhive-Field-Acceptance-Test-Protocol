export function PropellerOrientationDiagram() {
  return (
    <section className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-navy/10">
      <h2 className="font-heading text-lg font-semibold text-navy">
        How to fit the props
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-navy/80">
        The red triangle is the gimbal — that is the front. Align the drone to
        this picture. Motors 1 and 2 (blue) take a prop marked{" "}
        <span className="font-semibold">R</span> (counter-clockwise). Motors 3
        and 4 (green) take a prop marked{" "}
        <span className="font-semibold">L</span> (clockwise). Check the letter
        on the prop, not only the colour. If a prop is wrong, remove it with a
        Torx 10, fit the matching spare with both spacers, and tighten the two
        pre-loctited screws to 1 N·m.
      </p>
      <img
        src="/propeller-orientation.png"
        alt="Propeller positions: 1 and 2 take R, 3 and 4 take L. Red triangle is the front."
        className="mx-auto mt-4 h-auto w-full max-w-sm"
      />
    </section>
  )
}
