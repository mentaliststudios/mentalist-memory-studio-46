import { useRouterState } from "@tanstack/react-router";
import { useEffect, useState } from "react";

import { MascotSays } from "@/components/common/MascotSays";
import { noxMood, noxShows } from "@/lib/mascot";

/**
 * An occasional tip from Nox under a page header. It appears on some visits only, with a changing
 * line and mood, so it feels like company rather than a fixture. Nothing is stored beyond the
 * visit count of this browser tab.
 */
export function MascotNote() {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const [seed, setSeed] = useState<string | null>(null);

  useEffect(() => {
    let visit = 0;
    try {
      const key = `mentalist.nox.${path}`;
      visit = Number(sessionStorage.getItem(key) ?? "0") + 1;
      sessionStorage.setItem(key, String(visit));
    } catch {
      visit = 1;
    }
    setSeed(`${path}:${new Date().toISOString().slice(0, 10)}:${visit}`);
  }, [path]);

  if (!seed || !noxShows(seed)) return null;
  return (
    <MascotSays
      group="page"
      seed={seed}
      mood={noxMood(seed)}
      className="[&_svg]:size-11 [&_img]:size-11"
    />
  );
}
