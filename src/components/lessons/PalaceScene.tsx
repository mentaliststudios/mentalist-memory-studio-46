import { Apple, Egg, Fish, Milk, type LucideIcon } from "lucide-react";
import { useEffect, useState } from "react";

import { useI18n } from "@/lib/i18n/preferences";
import { cn } from "@/lib/utils";

export interface SceneProps {
  /** Index of the current lesson step. */
  stage: number;
  /** Whether the lesson is playing on its own. */
  playing: boolean;
}

interface Room {
  name: string;
  x: number;
  y: number;
}

const ROOM_W = 140;
const ROOM_H = 90;
// Walking order, clockwise from the entrance.
const ROOMS: Room[] = [
  { name: "Entrance", x: 20, y: 20 },
  { name: "Living room", x: 160, y: 20 },
  { name: "Kitchen", x: 160, y: 110 },
  { name: "Bedroom", x: 20, y: 110 },
];

const ITEMS: { label: string; Icon: LucideIcon }[] = [
  { label: "Milk", Icon: Milk },
  { label: "Eggs", Icon: Egg },
  { label: "Apples", Icon: Apple },
  { label: "Fish", Icon: Fish },
];

const STOPS = ROOMS.map((room) => ({ x: room.x + ROOM_W / 2, y: room.y + ROOM_H / 2 }));
const ROUTE = STOPS.map((s, i) => `${i ? "L" : "M"}${s.x} ${s.y}`).join(" ");
const RECALL_STEP_MS = 1500;

/** The Memory Palace lesson picture: a floor plan, a route, images at the stops, and a walk-through. */
export function PalaceScene({ stage, playing }: SceneProps) {
  const { tt } = useI18n();
  const [recallIndex, setRecallIndex] = useState(0);

  useEffect(() => {
    setRecallIndex(0);
  }, [stage]);

  useEffect(() => {
    if (stage !== 3 || !playing) return;
    const id = window.setInterval(
      () => setRecallIndex((i) => Math.min(i + 1, ITEMS.length - 1)),
      RECALL_STEP_MS,
    );
    return () => window.clearInterval(id);
  }, [stage, playing]);

  const routeShown = stage >= 1;
  const recalling = stage === 3;
  const spotlight = STOPS[recalling ? recallIndex : ITEMS.length - 1] ?? STOPS[0]!;

  const itemShown = (i: number) => stage >= 2 && (!recalling || i <= recallIndex);
  const labelShown = (i: number) => stage >= 4 || (recalling && i <= recallIndex);

  return (
    <svg viewBox="0 0 320 220" className="h-full w-full" aria-hidden="true">
      {ROOMS.map((room, i) => (
        <g
          key={room.name}
          className="transition-opacity duration-500 ease-out"
          style={{ transitionDelay: `${i * 120}ms` }}
        >
          <rect
            x={room.x}
            y={room.y}
            width={ROOM_W}
            height={ROOM_H}
            rx={8}
            className="fill-card stroke-border-strong"
            strokeWidth={2}
          />
          <text
            x={room.x + 10}
            y={room.y + 16}
            className="fill-muted-foreground text-[9px] font-bold"
          >
            {tt(`sc.room.${i}`, room.name)}
          </text>
        </g>
      ))}

      <path
        d={ROUTE}
        pathLength={1}
        fill="none"
        strokeWidth={3}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray="0.02 0.03"
        className={cn(
          "stroke-primary/60 transition-opacity duration-700 ease-out",
          routeShown ? "opacity-100" : "opacity-0",
        )}
      />

      {STOPS.map((stop, i) => (
        <g key={i}>
          <circle
            cx={stop.x}
            cy={stop.y}
            r={10}
            className={cn(
              "fill-primary transition-opacity duration-500 ease-out",
              routeShown ? "opacity-100" : "opacity-0",
            )}
            style={{ transitionDelay: `${i * 150}ms` }}
          />
          <text
            x={stop.x}
            y={stop.y + 4}
            textAnchor="middle"
            className={cn(
              "fill-primary-foreground text-[11px] font-extrabold transition-opacity duration-500 ease-out",
              routeShown ? "opacity-100" : "opacity-0",
            )}
            style={{ transitionDelay: `${i * 150}ms` }}
          >
            {i + 1}
          </text>
        </g>
      ))}

      {ITEMS.map(({ label, Icon }, i) => {
        const stop = STOPS[i]!;
        const shown = itemShown(i);
        const active = recalling && i === recallIndex;
        return (
          <g key={label}>
            <g
              className={cn(
                "transition-[opacity,transform] duration-300 ease-out",
                shown ? "opacity-100" : "opacity-0",
                shown ? (active ? "scale-125" : "scale-100") : "scale-75",
              )}
              style={{
                transformBox: "fill-box",
                transformOrigin: "center",
                transitionDelay: stage === 2 ? `${i * 350}ms` : "0ms",
              }}
            >
              <circle
                cx={stop.x + 24}
                cy={stop.y - 18}
                r={15}
                className="fill-surface-2 stroke-primary"
                strokeWidth={1.5}
              />
              <Icon
                x={stop.x + 14}
                y={stop.y - 28}
                width={20}
                height={20}
                className="text-primary"
              />
            </g>
            <text
              x={stop.x + 24}
              y={stop.y + 22}
              textAnchor="middle"
              className={cn(
                "fill-foreground text-[10px] font-bold transition-opacity duration-300 ease-out",
                labelShown(i) ? "opacity-100" : "opacity-0",
              )}
            >
              {tt(`sc.item.${i}`, label)}
            </text>
          </g>
        );
      })}

      <g
        className={cn(
          "transition-[transform,opacity] duration-700 ease-out",
          stage >= 3 ? "opacity-100" : "opacity-0",
        )}
        style={{ transform: `translate(${spotlight.x}px, ${spotlight.y}px)` }}
      >
        <circle r={17} fill="none" strokeWidth={3} className="stroke-primary" />
      </g>
    </svg>
  );
}
