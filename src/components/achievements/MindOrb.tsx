import { cn } from "@/lib/utils";

/** How many growth stages the orb has (0 to 5). Two titles share a stage, so it changes every other title. */
export const ORB_MAX_STAGE = 5;
export const orbStage = (rank: number) =>
  Math.max(0, Math.min(ORB_MAX_STAGE, Math.floor(rank / 2)));

const SATELLITES = [
  { x: 32, y: 4 },
  { x: 60, y: 32 },
  { x: 32, y: 60 },
  { x: 4, y: 32 },
];

/**
 * A small companion that grows with your title: a core, then rings, then orbiting sparks.
 * Decorative: the level and title are always written next to it.
 */
export function MindOrb({
  rank,
  className,
  children,
}: {
  rank: number;
  className?: string;
  children?: React.ReactNode;
}) {
  const stage = orbStage(rank);
  const rings = Math.min(stage, 3);
  const sparks = stage >= 3 ? stage - 2 : 0; // 1 to 3 satellites at stages 3, 4 and 5
  return (
    <span className={cn("relative grid shrink-0 place-items-center", className)}>
      <svg viewBox="0 0 64 64" className="absolute inset-0 size-full" aria-hidden="true">
        <circle cx="32" cy="32" r="22" className="fill-primary/20 animate-glow-pulse" />
        {Array.from({ length: rings }, (_, i) => (
          <circle
            key={i}
            cx="32"
            cy="32"
            r={22 + i * 3}
            fill="none"
            strokeWidth="1.5"
            className="stroke-primary"
            strokeOpacity={0.7 - i * 0.2}
          />
        ))}
        <circle cx="32" cy="32" r="17" className="fill-primary/80" />
        <circle cx="26" cy="26" r="5" className="fill-white/40" />
        {SATELLITES.slice(0, sparks).map((p, i) => (
          <circle key={i} cx={p.x} cy={p.y} r="2.5" className="fill-primary animate-twinkle" />
        ))}
        {stage === ORB_MAX_STAGE ? (
          <path
            d="M32 8l2.2 5.8L40 16l-5.8 2.2L32 24l-2.2-5.8L24 16l5.8-2.2z"
            className="fill-white/90 animate-twinkle"
          />
        ) : null}
      </svg>
      <span className="relative font-display text-xl font-extrabold text-primary-foreground">
        {children}
      </span>
    </span>
  );
}
