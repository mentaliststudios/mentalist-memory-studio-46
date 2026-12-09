import { useI18n } from "@/lib/i18n/preferences";
import type { Glyph, Grid } from "@/lib/iq/types";
import { cn } from "@/lib/utils";

const SCALE = [0.4, 0.65, 0.92];

/** One figure of a matrix puzzle: shape × fill × size. Drawn in the text colour. */
export function GlyphSvg({ glyph, className }: { glyph: Glyph; className?: string }) {
  const r = 46 * SCALE[glyph.size];
  const fill = glyph.fill === 0 ? "none" : "currentColor";
  const common = {
    fill,
    fillOpacity: glyph.fill === 1 ? 0.3 : 1,
    stroke: "currentColor",
    strokeWidth: 5,
    strokeLinejoin: "round" as const,
  };
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true" className={cn("size-full", className)}>
      {glyph.shape === 0 ? <circle cx="50" cy="50" r={r} {...common} /> : null}
      {glyph.shape === 1 ? (
        <rect x={50 - r * 0.9} y={50 - r * 0.9} width={r * 1.8} height={r * 1.8} {...common} />
      ) : null}
      {glyph.shape === 2 ? (
        <polygon
          points={`50,${50 - r} ${50 + r},${50 + r * 0.85} ${50 - r},${50 + r * 0.85}`}
          {...common}
        />
      ) : null}
    </svg>
  );
}

/** A little picture made of filled squares, used for the rotation puzzles. */
export function GridSvg({ grid, className }: { grid: Grid; className?: string }) {
  const n = grid.length;
  return (
    <svg
      viewBox={`0 0 ${n * 10} ${n * 10}`}
      aria-hidden="true"
      className={cn("size-full", className)}
    >
      {grid.flatMap((row, y) =>
        row.map((on, x) =>
          on ? (
            <rect
              key={`${y}-${x}`}
              x={x * 10 + 0.6}
              y={y * 10 + 0.6}
              width="8.8"
              height="8.8"
              rx="1.2"
              fill="currentColor"
            />
          ) : null,
        ),
      )}
    </svg>
  );
}

/** The 3×3 matrix with its last piece missing. */
export function MatrixView({ cells }: { cells: (Glyph | null)[] }) {
  const { t } = useI18n();
  return (
    <div
      role="img"
      aria-label={t("iq.visual")}
      className="mx-auto grid w-full max-w-[19rem] grid-cols-3 gap-2 text-foreground"
    >
      {cells.map((glyph, i) => (
        <div
          key={i}
          className={cn(
            "grid aspect-square place-items-center rounded-xl p-2",
            glyph
              ? "bg-surface-2"
              : "border-2 border-dashed border-primary text-3xl font-extrabold text-primary",
          )}
        >
          {glyph ? <GlyphSvg glyph={glyph} /> : "?"}
        </div>
      ))}
    </div>
  );
}
