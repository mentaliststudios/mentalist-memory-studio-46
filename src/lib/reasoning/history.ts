export const REASONING_STORAGE_KEY = "mentalist-reasoning";

export interface ReasoningHistory {
  /** Best score so far, in percent. */
  best: number;
  /** Most recent score, in percent. */
  last: number;
  attempts: number;
}

const inPercent = (value: unknown): value is number =>
  typeof value === "number" && Number.isFinite(value) && value >= 0 && value <= 100;

export function parseHistory(raw: string | null): ReasoningHistory | null {
  if (!raw) return null;
  try {
    const value = JSON.parse(raw) as Partial<ReasoningHistory> | null;
    if (
      value &&
      inPercent(value.best) &&
      inPercent(value.last) &&
      Number.isInteger(value.attempts) &&
      (value.attempts as number) > 0
    ) {
      return { best: value.best, last: value.last, attempts: value.attempts as number };
    }
  } catch {
    // fall through: corrupted storage is treated as "no history"
  }
  return null;
}

export function nextHistory(previous: ReasoningHistory | null, percent: number): ReasoningHistory {
  return {
    best: Math.max(previous?.best ?? 0, percent),
    last: percent,
    attempts: (previous?.attempts ?? 0) + 1,
  };
}

export function loadHistory(): ReasoningHistory | null {
  try {
    return parseHistory(localStorage.getItem(REASONING_STORAGE_KEY));
  } catch {
    return null;
  }
}

export function saveHistory(history: ReasoningHistory): void {
  try {
    localStorage.setItem(REASONING_STORAGE_KEY, JSON.stringify(history));
  } catch {
    // Storage can be blocked: the result is still shown for this visit.
  }
}
