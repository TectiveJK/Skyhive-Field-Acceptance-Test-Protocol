const PERIPHERALS = [
  { n: "1", label: "Omnidirectional antennas" },
  { n: "2", label: "XY Gantry (moving arm). Keep hands clear." },
  { n: "3", label: "GNSS RTK system" },
  { n: "4", label: "Electrical and communication panel (side)" },
  { n: "5", label: "Landing and take-off platform" },
  {
    n: "6",
    label: "ReGen / Diesel Electric system, with the electrical panel and switch facing the hive",
  },
  { n: "7", label: "Front storage (cable reel and items on the rack)" },
  { n: "8", label: "Transport-safe storage rack" },
  { n: "9", label: "Trailer — the hive, ReGen and rack are integrated on it" },
]

export function TrailerPeripherals() {
  return (
    <section className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-navy/10">
      <h2 className="font-heading text-lg font-semibold text-navy">
        Trailer peripherals
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-navy/80">
        Walk the delivered trailer against this picture. The four main elements
        are the SkyHive, the ReGen (6), the front storage rack (7, 8), and the
        trailer (9). A missing required item is a fail.
      </p>
      <img
        src="/skyhive-trailer-peripherals.png"
        alt="SkyHive trailer with numbered peripherals: antennas, XY gantry, GNSS RTK, side panel, platform, ReGen, storage rack and trailer."
        className="mx-auto mt-4 h-auto w-full"
      />
      <ol className="mt-4 space-y-2 text-sm leading-relaxed text-navy/90">
        {PERIPHERALS.map((item) => (
          <li key={item.n} className="flex gap-3">
            <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-navy text-xs font-semibold text-white">
              {item.n}
            </span>
            <span>{item.label}</span>
          </li>
        ))}
      </ol>
      <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
        Optional, only if this unit is specified with them: a 2 ft comms dish on
        the front rack, and a tracking antenna stored in one of the two casings.
        Also open the supplied boxes and confirm cables, power supplies and any
        other listed accessories.
      </p>
    </section>
  )
}
