// A conceptual neighbourhood, in oblique projection. No geographic data.
function Block({
  x,
  y,
  w,
  h,
  roof = false,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  roof?: boolean;
}) {
  const distance = ([cx, cy]: number[]) => Math.hypot(cx - x - w / 2, cy - y + h);
  const closest = sites.reduce((a, b) => (distance(a) < distance(b) ? a : b));
  const d = w * 0.44;
  return (
    <g
      transform={`translate(${x} ${y})`}
      stroke="var(--line)"
      strokeWidth=".9"
      strokeLinejoin="round"
    >
      <path fill="var(--shade)" stroke="none" d={`M-50 4l50 22 ${w} ${d} 32 -16 -${w} -${d}Z`} />
      <g transform="skewY(25)">
        <rect width={w} height={h} y={-h} fill="var(--paper)" />
        {Array.from({ length: Math.floor(h / 19) }, (_, i) => (
          <path
            key={i}
            d={`M5 ${-h + 10 + i * 18}h${w - 10}`}
            stroke="var(--glass)"
            className="windows"
            style={{ animationDelay: -sites.indexOf(closest) * 0.83 + "s" }}
            strokeDasharray="6 3"
            strokeWidth="7"
          />
        ))}
      </g>
      <g transform={`translate(${w} ${w * 0.466}) skewY(-25)`}>
        <rect width="34" height={h} y={-h} fill="var(--shade)" />
        {Array.from({ length: Math.floor(h / 19) }, (_, i) => (
          <path
            key={i}
            d={`M5 ${-h + 10 + i * 18}h23`}
            stroke="var(--line)"
            className="windows"
            style={{ animationDelay: -sites.indexOf(closest) * 0.83 + "s" }}
            strokeDasharray="6 3"
            strokeWidth="7"
          />
        ))}
      </g>
      <g transform={`translate(0 ${-h})`}>
        <path fill="var(--paper)" d={`M0 0l34 -16 ${w} ${w * 0.466} -34 16Z`} />
        {roof ? (
          <>
            <path d={`M-3 0l20 -23 ${w + 6} ${w * 0.466} -20 23Z`} fill="#2973ec" />
            <path d={`M${w} ${w * 0.466}l17 -23 18 7Z`} fill="var(--shade)" />
          </>
        ) : (
          <path d={`M5 0l29 -13 ${w - 10} ${(w - 10) * 0.466} -29 13Z`} fill="var(--shade)" />
        )}
      </g>
    </g>
  );
}
const sites = [
  [109, 275],
  [213, 391],
  [497, 391],
  [575, 238],
  [223, 197],
];
export function City({ label }: { label: string }) {
  return (
    <svg className="city reveal" viewBox="0 0 680 540" role="img" aria-label={label}>
      <defs>
        <pattern id="lots" width="92" height="44" patternUnits="userSpaceOnUse">
          <path d="M0 22L46 0 92 22 46 44Z" stroke="var(--line)" opacity=".5" fill="none" />
        </pattern>
        <radialGradient id="edge">
          <stop offset=".52" stopColor="white" />
          <stop offset="1" stopColor="black" />
        </radialGradient>
        <mask id="fade">
          <ellipse cx="340" cy="327" rx="362" ry="211" fill="url(#edge)" />
        </mask>
        <g id="tree">
          <path d="M0 0v-20" stroke="var(--line)" strokeWidth="2" />
          <ellipse cy="-19" rx="7" ry="14" fill="var(--line)" />
          <path d="M0 -5q14 -9 0 -28" fill="var(--glass)" />
        </g>
      </defs>
      <g mask="url(#fade)">
        <path fill="url(#lots)" d="M0 110H680V540H0z" />
        {[1, 2, 3].map((i) => (
          <ellipse
            key={i}
            cx="343"
            cy="325"
            rx={99 * i}
            ry={47 * i}
            fill="none"
            stroke="var(--link)"
            opacity=".34"
            strokeDasharray={i === 2 ? "4 6" : "none"}
          />
        ))}
        <path
          stroke="var(--shade)"
          fill="none"
          strokeWidth="13"
          d="M0 260L538 518M31 396L600 125M85 510L680 225"
        />
      </g>
      {[
        [135, 234, 28, 41],
        [186, 226, 31, 60],
        [232, 238, 43, 37],
        [404, 215, 25, 41],
        [442, 221, 37, 71],
        [477, 247, 44, 44],
        [525, 241, 40, 71],
        [550, 275, 44, 65],
        [87, 308, 58, 34],
        [150, 331, 36, 33],
      ].map(([x, y, w, h]) => (
        <Block key={x} x={x} y={y} w={w} h={h} roof={h < 36} />
      ))}
      {[
        [67, 297],
        [155, 263],
        [286, 273],
        [485, 287],
        [516, 310],
        [601, 323],
        [237, 316],
        [241, 486],
        [225, 479],
        [431, 464],
        [451, 454],
        [544, 403],
        [323, 429],
        [314, 435],
        [80, 355],
      ].map(([x, y]) => (
        <use key={x} href="#tree" x={x} y={y} />
      ))}
      <g fill="none" stroke="var(--link)" strokeWidth="1.4">
        {sites.map(([x, y], i) => {
          const d = `M343 132Q${x} ${y - 150} ${x} ${y}`;
          return (
            <g key={x}>
              <path d={d} opacity=".52" />
              <path
                d={d}
                className="packet"
                pathLength="100"
                strokeWidth="3.5"
                strokeLinecap="round"
                style={{ animationDelay: -i * 0.83 + "s" }}
              />
            </g>
          );
        })}
      </g>
      <g transform="translate(343 325)">
        <path d="M-89 3L0 -39 89 3 0 45Z" fill="var(--paper)" stroke="var(--line)" />
        <path d="M-89 3v8L0 53l89 -42V3L0 45Z" fill="var(--shade)" stroke="var(--line)" />
        <g stroke="var(--steel)" strokeWidth="3" fill="none" strokeLinejoin="round">
          <path d="M-33 0L-6 -198H6L33 0M0 15V-239M-33 0L0 15 33 0" />
          {Array.from({ length: 7 }, (_, i) => {
            const w = 33 - i * 3.8,
              h = -i * 28;
            return (
              <g key={i} strokeWidth="1.9">
                <path d={`M${-w} ${h}l${w * 2 - 4} -28H${4 - w}L${w} ${h}Z`} />
                <path stroke="var(--link)" d={`M${-w} ${h}L0 ${h + w * 0.45} ${w} ${h}`} />
              </g>
            );
          })}
          <path d="M-27 -174H27M-23 -199H23M-21 -154H23" />
        </g>
        {[-1, 1].map((k) => (
          <g key={k} transform={`scale(${k} 1)`}>
            <rect
              x="17"
              y="-211"
              width="10"
              height="47"
              rx="3"
              fill="var(--paper)"
              stroke="var(--link)"
              strokeWidth="2"
            />
            {[1, 2, 3].map((i) => (
              <path
                key={i}
                className="wave"
                d={`M${23 + i * 12} ${-225 - i * 7}q${12 + i * 6} ${19 + i * 7} 0 ${38 + i * 14}`}
                stroke="var(--link)"
                strokeWidth="3.5"
                strokeLinecap="round"
                fill="none"
                style={{ animationDelay: i * 0.28 + "s" }}
              />
            ))}
          </g>
        ))}
        <circle cy="-239" r="5" fill="var(--link)" />
        <circle
          cx="-14"
          cy="-147"
          r="12"
          fill="var(--shade)"
          stroke="var(--link)"
          strokeWidth="2"
        />
      </g>
      <Block x={162} y={415} w={77} h={35} roof />
      <Block x={437} y={413} w={87} h={39} />
      <Block x={475} y={350} w={52} h={31} roof />
      {sites.map(([x, y], i) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          <circle
            r="20"
            className="arrival"
            fill="var(--link)"
            fillOpacity=".18"
            style={{ animationDelay: -i * 0.83 + "s" }}
          />
          <circle r="9" fill="#155ae9" stroke="white" strokeWidth="3" />
        </g>
      ))}
    </svg>
  );
}
