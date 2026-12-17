import { DOMAINS, type Domain, type TestMode } from "./types";

export const IQ_STORAGE_KEY = "mentalist-iq-v2";
export const MAX_RESULTS = 10;

export interface IqResult {
  /** When the test was finished (epoch milliseconds). */
  at: number;
  overall: number;
  /** Only the parts that were taken: all five (quick) or all seven (full). */
  domains: Partial<Record<Domain, number>>;
  mode?: TestMode;
}

const isIndex = (v: unknown): v is number =>
  typeof v === "number" && Number.isFinite(v) && v >= 0 && v <= 100;

export function parseResults(raw: string | null): IqResult[] {
  if (!raw) return [];
  try {
    const list = JSON.parse(raw) as unknown;
    if (!Array.isArray(list)) return [];
    const out: IqResult[] = [];
    for (const entry of list) {
      const e = entry as Partial<IqResult> | null;
      if (!e || typeof e.at !== "number" || !isIndex(e.overall) || !e.domains) continue;
      const domains: Partial<Record<Domain, number>> = {};
      for (const d of DOMAINS) {
        const v = (e.domains as Record<string, unknown>)[d];
        if (isIndex(v)) domains[d] = v;
      }
      if (Object.keys(domains).length === 0) continue;
      out.push({
        at: e.at,
        overall: e.overall,
        domains,
        ...(e.mode === "quick" || e.mode === "full" ? { mode: e.mode } : {}),
      });
    }
    return out.slice(-MAX_RESULTS);
  } catch {
    return [];
  }
}

export function addResult(results: IqResult[], result: IqResult): IqResult[] {
  return [...results, result].slice(-MAX_RESULTS);
}

export function loadResults(): IqResult[] {
  try {
    return parseResults(localStorage.getItem(IQ_STORAGE_KEY));
  } catch {
    return [];
  }
}

export function saveResults(results: IqResult[]): void {
  try {
    localStorage.setItem(IQ_STORAGE_KEY, JSON.stringify(results));
  } catch {
    // Storage can be blocked: the result is still shown for this visit.
  }
}
