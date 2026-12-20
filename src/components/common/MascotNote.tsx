import { useRouterState } from "@tanstack/react-router";

import { MascotSays } from "@/components/common/MascotSays";

/** A short tip from Nox under a page header. It changes with the page and the day, not on every render. */
export function MascotNote() {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const day = new Date().toISOString().slice(0, 10);
  return <MascotSays group="page" seed={`${path}:${day}`} className="[&_svg]:size-11" />;
}
