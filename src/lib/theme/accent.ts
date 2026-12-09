import { useSyncExternalStore } from "react";

export const ACCENTS = ["crimson", "violet", "blue", "emerald", "pink"] as const;
export type Accent = (typeof ACCENTS)[number];

export const ACCENT_STORAGE_KEY = "mentalist-accent";
/** Mentalist's own neon red stays the default. */
export const DEFAULT_ACCENT: Accent = "crimson";

/** Swatch colours for the picker (fixed, they do not depend on the current theme). */
export const ACCENT_SWATCH: Record<Accent, string> = {
  crimson: "#e5384d",
  violet: "#8b5cf6",
  blue: "#3b82f6",
  emerald: "#10b981",
  pink: "#ec4899",
};

/** Runs in <head> before first paint, so the accent is right with no flash. Keep in sync with parseAccent. */
export const ACCENT_INIT_SCRIPT = `(function(){try{var a=localStorage.getItem("${ACCENT_STORAGE_KEY}");if(${JSON.stringify(ACCENTS.slice(1))}.indexOf(a)>-1)document.documentElement.setAttribute("data-accent",a)}catch(e){}})();`;

export function parseAccent(value: unknown): Accent {
  return ACCENTS.find((accent) => accent === value) ?? DEFAULT_ACCENT;
}

export function applyAccent(accent: Accent): void {
  const root = document.documentElement;
  if (accent === DEFAULT_ACCENT) root.removeAttribute("data-accent");
  else root.setAttribute("data-accent", accent);
}

let current: Accent | null = null;
const listeners = new Set<() => void>();

function readStored(): Accent {
  try {
    return parseAccent(localStorage.getItem(ACCENT_STORAGE_KEY));
  } catch {
    return DEFAULT_ACCENT;
  }
}

function getSnapshot(): Accent {
  return (current ??= readStored());
}

export function setAccent(accent: Accent): void {
  current = accent;
  try {
    localStorage.setItem(ACCENT_STORAGE_KEY, accent);
  } catch {
    // Storage can be blocked (private mode): the choice still applies for this visit.
  }
  applyAccent(accent);
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key !== ACCENT_STORAGE_KEY) return;
    current = parseAccent(event.newValue);
    applyAccent(current);
    listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function useAccent() {
  const accent = useSyncExternalStore(subscribe, getSnapshot, () => DEFAULT_ACCENT);
  return { accent, setAccent };
}
