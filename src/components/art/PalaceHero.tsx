import { cn } from "@/lib/utils";

const LINE = "var(--primary)";
const SOFT = "var(--primary-glow)";
const BODY = "color-mix(in oklab, var(--surface) 86%, var(--primary))";
const LIT = "color-mix(in oklab, var(--primary) 50%, transparent)";
const center = { transformBox: "fill-box", transformOrigin: "center" } as const;

function Spark({ x, y, s, delay }: { x: number; y: number; s: number; delay: number }) {
  return (
    <path
      d={`M${x} ${y - s}Q${x} ${y} ${x + s} ${y}Q${x} ${y} ${x} ${y + s}Q${x} ${y} ${x - s} ${y}Q${x} ${y} ${x} ${y - s}Z`}
      fill={SOFT}
      className="animate-twinkle"
      style={{ ...center, animationDelay: `${delay}s` }}
    />
  );
}

function Key({ x, y, r, delay }: { x: number; y: number; r: number; delay: number }) {
  // Position on the outer group; the animation (which sets transform) runs on the inner one.
  return (
    <g transform={`translate(${x} ${y}) rotate(${r})`}>
      <g
        fill="none"
        stroke={SOFT}
        strokeWidth={2}
        strokeLinecap="round"
        className="animate-twinkle"
        style={{ ...center, animationDelay: `${delay}s` }}
      >
        <circle cx={0} cy={0} r={5} />
        <path d="M5 0H25M19 0v6M24 0v5" />
      </g>
    </g>
  );
}

/** Original animated memory palace in neon line art. Decorative: the page text carries meaning. */
export function PalaceHero({ className }: { className?: string }) {
  return (
    <div className={cn("relative aspect-[320/340]", className)} aria-hidden="true">
      <div
        className="animate-glow-pulse absolute inset-[8%] rounded-full"
        style={{
          background:
            "radial-gradient(closest-side, color-mix(in oklab, var(--primary) 38%, transparent), transparent)",
        }}
      />
      <svg viewBox="0 0 320 340" className="relative h-full w-full" fill="none">
        <g strokeLinejoin="round" strokeLinecap="round" strokeWidth={2}>
          <ellipse cx={160} cy={296} rx={128} ry={19} stroke={SOFT} opacity={0.45} />
          <ellipse cx={160} cy={296} rx={100} ry={13} stroke={SOFT} opacity={0.8} />
          <g
            stroke={LINE}
            fill={BODY}
            style={{
              filter: "drop-shadow(0 0 7px color-mix(in oklab, var(--primary) 70%, transparent))",
            }}
          >
            <rect x={104} y={232} width={112} height={60} />
            <path d="M58 292V176h46v116M52 176l29-46 29 46Z" />
            <path d="M216 292V176h46v116M210 176l29-46 29 46Z" />
            <path d="M120 292V150h80v142M110 150l50-58 50 58Z" />
            <path d="M160 92V64" />
            <path d="M160 64l24 8-24 8Z" fill={SOFT} />
            <path d="M143 292v-40a17 17 0 0 1 34 0v40Z" fill={LIT} className="animate-glow-pulse" />
            <path d="M152 210v-10a8 8 0 0 1 16 0v10Z" fill={LIT} />
            <path d="M74 238v-10a7 7 0 0 1 14 0v10ZM232 238v-10a7 7 0 0 1 14 0v10Z" fill={LIT} />
          </g>
          <path
            d="M26 322C84 296 118 322 160 298"
            stroke={SOFT}
            strokeDasharray="2 7"
            opacity={0.7}
          />
          {[
            [40, 316],
            [84, 308],
            [122, 312],
            [160, 299],
          ].map(([cx, cy], i) => (
            <circle
              key={i}
              cx={cx}
              cy={cy}
              r={3.5}
              fill={SOFT}
              stroke="none"
              className="animate-glow-pulse"
              style={{ animationDelay: `${i * 0.5}s` }}
            />
          ))}
        </g>
        <Spark x={40} y={120} s={9} delay={0} />
        <Spark x={278} y={96} s={11} delay={0.7} />
        <Spark x={300} y={206} s={7} delay={1.4} />
        <Spark x={22} y={236} s={6} delay={0.4} />
        <Spark x={254} y={44} s={6} delay={1.1} />
        <Spark x={112} y={44} s={7} delay={1.8} />
        <Key x={22} y={172} r={-30} delay={0.9} />
        <Key x={268} y={152} r={25} delay={1.6} />
      </svg>
    </div>
  );
}
