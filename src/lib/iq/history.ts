import { DOMAINS, type Domain } from "./types";

export const IQ_STORAGE_KEY = "mentalist-iq-v2";
export const MAX_RESULTS = 10;

export interface IqResult {
  /** When the test was finished (epoch milliseconds). */
  at: number;
  overall: number;
  domains: Record<Domain, number>;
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
      const domains = {} as Record<Domain, number>;
      let ok = true;
      for (const d of DOMAINS) {
        const v = (e.domains as Record<string, unknown>)[d];
        if (isIndex(v)) domains[d] = v;
        else ok = false;
      }
      if (ok) out.push({ at: e.at, overall: e.overall, domains });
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
