import { roomShapes, type RoomId, type Tone } from "./roomGeometry";

const line = "var(--primary)";
const tint = (pct: number) => `color-mix(in oklab, var(--primary) ${pct}%, transparent)`;

const toneStyle: Record<Tone, { fill: string; stroke: string }> = {
  floor: { fill: tint(10), stroke: tint(60) },
  wall: { fill: tint(5), stroke: tint(45) },
  rug: { fill: tint(20), stroke: tint(65) },
  left: { fill: tint(16), stroke: line },
  right: { fill: tint(24), stroke: line },
  top: { fill: tint(34), stroke: line },
  glow: { fill: tint(42), stroke: "var(--primary-glow)" },
};

/** Original neon-line isometric room, drawn with theme colors so it fits light and dark. */
export function RoomArt({ id, className }: { id: RoomId; className?: string }) {
  return (
    <svg
      viewBox="0 0 240 190"
      role="img"
      aria-label={`Illustrated ${id.replace("-", " ")}`}
      className={className}
    >
      <g
        strokeWidth={1.4}
        strokeLinejoin="round"
        style={{
          filter: "drop-shadow(0 0 5px color-mix(in oklab, var(--primary) 45%, transparent))",
        }}
      >
        {roomShapes(id).map((shape, index) => (
          <polygon key={index} points={shape.points} style={toneStyle[shape.tone]} />
        ))}
      </g>
    </svg>
  );
}
