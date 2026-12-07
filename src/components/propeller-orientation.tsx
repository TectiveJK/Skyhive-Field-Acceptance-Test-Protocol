export function PropellerOrientationDiagram() {
  return (
    <section className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-navy/10">
      <h2 className="font-heading text-lg font-semibold text-navy">
        Align the drone to this picture
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
        Gimbal side is the front (red triangle). ReFly carries two R props
        (counter-clockwise) on motors 1 and 2, and two L props (clockwise) on
        motors 3 and 4. Check the marking on the prop.
      </p>
      <svg
        viewBox="0 0 320 280"
        className="mx-auto mt-4 h-auto w-full max-w-sm"
        role="img"
        aria-label="ReFly propeller positions: 1 and 2 are R, 3 and 4 are L. Gimbal is the front."
      >
        <title>ReFly propeller orientation</title>
        <line x1="92" y1="78" x2="228" y2="202" stroke="#9aa3ad" strokeWidth="6" />
        <line x1="228" y1="78" x2="92" y2="202" stroke="#9aa3ad" strokeWidth="6" />
        <Motor x={80} y={70} fill="#43a047" label="3" clockwise={false} />
        <Motor x={240} y={70} fill="#4fc3f7" label="1" clockwise />
        <Motor x={80} y={210} fill="#4fc3f7" label="2" clockwise />
        <Motor x={240} y={210} fill="#43a047" label="4" clockwise={false} />
        <rect
          x="136"
          y="116"
          width="48"
          height="48"
          rx="6"
          transform="rotate(45 160 140)"
          fill="white"
          stroke="#c5ccd3"
          strokeWidth="2"
        />
        <polygon points="160,124 172,152 148,152" fill="#e53935" />
      </svg>
      <ul className="mt-4 grid grid-cols-2 gap-2 text-sm text-navy">
        <li className="rounded-2xl bg-navy/5 px-3 py-2">
          <span className="font-semibold">1 and 2</span> · R · counter-clockwise
        </li>
        <li className="rounded-2xl bg-navy/5 px-3 py-2">
          <span className="font-semibold">3 and 4</span> · L · clockwise
        </li>
      </ul>
      <img
        src="/refly-propellers.png"
        alt="ReFly spare-prop diagram: motors 1 and 2 take R, motors 3 and 4 take L. Gimbal is the front."
        className="mt-4 w-full rounded-2xl ring-1 ring-navy/10"
      />
    </section>
  )
}

function Motor({
  x,
  y,
  fill,
  label,
  clockwise,
}: {
  x: number
  y: number
  fill: string
  label: string
  clockwise: boolean
}) {
  const arrows = clockwise
    ? [arc(x, y, 28, 200, 70), arc(x, y, 28, 20, 70)]
    : [arc(x, y, 28, 340, -70), arc(x, y, 28, 160, -70)]

  return (
    <g>
      <circle cx={x} cy={y} r="36" fill={fill} />
      <circle cx={x} cy={y} r="12" fill="white" />
      <text
        x={x}
        y={y + 6}
        textAnchor="middle"
        fontSize="18"
        fontWeight="700"
        fill="#17324d"
      >
        {label}
      </text>
      {arrows.map((d) => (
        <path
          key={d}
          d={d}
          fill="none"
          stroke="white"
          strokeWidth="3"
          strokeLinecap="round"
        />
      ))}
    </g>
  )
}

function arc(cx: number, cy: number, r: number, startDeg: number, span: number) {
  const start = polar(cx, cy, r, startDeg)
  const end = polar(cx, cy, r, startDeg + span)
  const large = Math.abs(span) > 180 ? 1 : 0
  const sweep = span >= 0 ? 1 : 0
  return `M ${start.x} ${start.y} A ${r} ${r} 0 ${large} ${sweep} ${end.x} ${end.y}`
}

function polar(cx: number, cy: number, r: number, deg: number) {
  const rad = ((deg - 90) * Math.PI) / 180
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) }
}
