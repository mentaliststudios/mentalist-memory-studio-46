import { useSyncExternalStore } from "react";

/** A tiny localStorage-backed store for per-browser preferences (works without a database). */
export function createLocalStore<T>(key: string, fallback: T, parse: (raw: unknown) => T) {
  let current: T | null = null;
  const listeners = new Set<() => void>();

  const read = (): T => {
    try {
      const raw = localStorage.getItem(key);
      return raw === null ? fallback : parse(JSON.parse(raw));
    } catch {
      return fallback;
    }
  };
  const get = (): T => (current ??= read());
  const set = (value: T): void => {
    current = value;
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Storage can be blocked: the value still applies for this visit.
    }
    listeners.forEach((l) => l());
  };
  const subscribe = (listener: () => void) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  };
  const useValue = (): [T, (value: T) => void] => [
    useSyncExternalStore(subscribe, get, () => fallback),
    set,
  ];
  return { get, set, useValue };
}
