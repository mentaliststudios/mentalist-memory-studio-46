import { useCallback, useMemo, useSyncExternalStore } from "react";

import {
  translate,
  translateKnown,
  translateLoose,
  translatePlural,
  type MessageKey,
} from "./index";
import { parseLocale, type Locale } from "./locales";
import { parseCountry, parseCurrency, type Currency } from "./region";
import {
  NO_PREFERENCES,
  resolvePreferences,
  type ExplicitPreferences,
  type Preferences,
} from "./resolve";

export const STORAGE_KEYS = {
  locale: "mentalist-locale",
  country: "mentalist-country",
  currency: "mentalist-currency",
} as const;

const SERVER_SNAPSHOT: Preferences = { locale: "en", country: null, currency: "USD" };

let explicit: ExplicitPreferences | null = null;
/** Country reported by Cloudflare for this visit. Never saved as a choice, only a fallback. */
let detectedCountry: string | null = null;
let snapshot: Preferences | null = null;
const listeners = new Set<() => void>();

function browserLanguages(): string[] {
  try {
    if (navigator.languages?.length) return [...navigator.languages];
    return navigator.language ? [navigator.language] : [];
  } catch {
    return [];
  }
}

function readStored(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStored(key: string, value: string | null): void {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch {
    // Storage can be blocked (private mode): the choice still applies for this visit.
  }
}

function readExplicit(): ExplicitPreferences {
  return {
    locale: parseLocale(readStored(STORAGE_KEYS.locale)),
    country: parseCountry(readStored(STORAGE_KEYS.country)),
    currency: parseCurrency(readStored(STORAGE_KEYS.currency)),
  };
}

function currentExplicit(): ExplicitPreferences {
  return (explicit ??= readExplicit());
}

function recompute(): Preferences {
  snapshot = resolvePreferences(currentExplicit(), browserLanguages(), detectedCountry);
  if (typeof document !== "undefined") document.documentElement.lang = snapshot.locale;
  return snapshot;
}

function getSnapshot(): Preferences {
  return snapshot ?? recompute();
}

/** Saves explicit choices on this device and updates the whole interface at once. */
export function setPreferences(patch: Partial<ExplicitPreferences>): void {
  const next = { ...currentExplicit(), ...patch };
  explicit = next;
  if ("locale" in patch) writeStored(STORAGE_KEYS.locale, next.locale);
  if ("country" in patch) writeStored(STORAGE_KEYS.country, next.country);
  if ("currency" in patch) writeStored(STORAGE_KEYS.currency, next.currency);
  recompute();
  listeners.forEach((listener) => listener());
}

export function getExplicitPreferences(): ExplicitPreferences {
  return { ...currentExplicit() };
}

export interface ProfilePreferenceFields {
  locale: string | null;
  country: string | null;
  currency: string | null;
}

/**
 * Called once per sign-in. Choices saved on the profile win (they follow the person across
 * devices); a choice made on this device that the profile doesn't have yet is returned so the
 * caller can save it to the profile.
 */
export function adoptProfilePreferences(profile: ProfilePreferenceFields): Partial<{
  locale: Locale;
  country: string;
  currency: Currency;
}> {
  const saved: ExplicitPreferences = {
    locale: parseLocale(profile.locale),
    country: parseCountry(profile.country),
    currency: parseCurrency(profile.currency),
  };
  const local = currentExplicit();
  const toPush: Partial<{ locale: Locale; country: string; currency: Currency }> = {};
  const patch: Partial<ExplicitPreferences> = {};
  for (const field of ["locale", "country", "currency"] as const) {
    if (saved[field] !== null) {
      if (saved[field] !== local[field]) (patch as Record<string, unknown>)[field] = saved[field];
    } else if (local[field] !== null) {
      (toPush as Record<string, unknown>)[field] = local[field];
    }
  }
  if (Object.keys(patch).length > 0) setPreferences(patch);
  return toPush;
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (!event.key || !Object.values<string>(STORAGE_KEYS).includes(event.key)) return;
    explicit = readExplicit();
    recompute();
    listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

/** Test helper: forget cached state so the next read starts from storage and the browser. */
/** Applies a detected country (ISO code) unless the person already chose one. */
export function setDetectedCountry(value: unknown): void {
  const code = parseCountry(value);
  if (!code || code === detectedCountry) return;
  detectedCountry = code;
  recompute();
  listeners.forEach((listener) => listener());
}

/**
 * Asks Cloudflare (same-origin /cdn-cgi/trace) which country the visit comes from. Only the
 * country line is read; the rest of the response (which includes the IP) is discarded, never
 * stored or sent. Silent on any failure: the browser language is used.
 */
export async function detectCountry(): Promise<void> {
  if (typeof window === "undefined" || currentExplicit().country) return;
  try {
    const cached = sessionStorage.getItem("mentalist-detected-country");
    if (cached) return setDetectedCountry(cached);
  } catch {
    // Session storage can be blocked; detection still works for this page.
  }
  try {
    const response = await fetch("/cdn-cgi/trace", { cache: "no-store" });
    if (!response.ok) return;
    const loc = /^loc=([A-Za-z]{2})$/m.exec(await response.text())?.[1];
    if (!loc || loc.toUpperCase() === "XX" || loc.toUpperCase() === "T1") return;
    try {
      sessionStorage.setItem("mentalist-detected-country", loc.toUpperCase());
    } catch {
      // Not cached; it will be asked again next visit.
    }
    setDetectedCountry(loc);
  } catch {
    // Offline, blocked or not behind Cloudflare (local development).
  }
}

export function resetPreferencesForTests(): void {
  detectedCountry = null;
  explicit = null;
  snapshot = null;
  listeners.clear();
}

export function usePreferences(): Preferences {
  return useSyncExternalStore(subscribe, getSnapshot, () => SERVER_SNAPSHOT);
}

/** Translation function plus the current language, country and currency. */
export function useI18n() {
  const prefs = usePreferences();
  const t = useCallback(
    (key: MessageKey, params?: Record<string, string | number>) =>
      translate(prefs.locale, key, params),
    [prefs.locale],
  );
  /** Translates a known English validation/auth sentence; unknown text is returned unchanged. */
  const tk = useCallback(
    (english: string | undefined) => translateKnown(prefs.locale, english),
    [prefs.locale],
  );
  /** Plural-aware lookup: `tp("unit.session", 3)` → "3 sessions". */
  const tp = useCallback(
    (base: string, count: number, params?: Record<string, string | number>) =>
      translatePlural(prefs.locale, base, count, params),
    [prefs.locale],
  );
  /** Dynamic-content lookup with an English fallback (technique names, lesson text, …). */
  const tt = useCallback(
    (key: string, fallback: string, params?: Record<string, string | number>) =>
      translateLoose(prefs.locale, key, fallback, params),
    [prefs.locale],
  );
  return useMemo(() => ({ ...prefs, t, tk, tp, tt }), [prefs, t, tk, tp, tt]);
}

export { NO_PREFERENCES };
export const getPreferences = getSnapshot;
