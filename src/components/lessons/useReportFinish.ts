import { useEffect, useRef } from "react";

/** What a finished practice reports: how many items it had and how many were right. */
export interface PracticeResult {
  total: number;
  correct: number;
}

/** Calls `report` once each time `done` turns true (so a restarted practice reports again). */
export function useReportFinish(done: boolean, report: () => void): void {
  const sent = useRef(false);
  const latest = useRef(report);
  latest.current = report;
  useEffect(() => {
    if (!done) {
      sent.current = false;
      return;
    }
    if (sent.current) return;
    sent.current = true;
    latest.current();
  }, [done]);
}
