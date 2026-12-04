/** Remembers, per method and per device, whether the tutorial should be skipped on Start. */
const key = (techniqueId: string) => `mentalist-skip-intro:${techniqueId}`;

export function isIntroSkipped(techniqueId: string): boolean {
  try {
    return localStorage.getItem(key(techniqueId)) === "1";
  } catch {
    return false;
  }
}

export function setIntroSkipped(techniqueId: string, skipped: boolean): void {
  try {
    if (skipped) localStorage.setItem(key(techniqueId), "1");
    else localStorage.removeItem(key(techniqueId));
  } catch {
    // Storage can be blocked: the tutorial simply keeps showing.
  }
}
