import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n/preferences";
import { SPEED_SECONDS, makeSpeedTrial, type SpeedTrial } from "@/lib/iq/speed";

/** Is the target symbol in the row? Answer as many as possible before the time runs out. */
export function SpeedPart({
  onDone,
}: {
  onDone: (result: { correct: number; wrong: number }) => void;
}) {
  const { t } = useI18n();
  const [running, setRunning] = useState(false);
  const [left, setLeft] = useState(SPEED_SECONDS);
  const [trial, setTrial] = useState<SpeedTrial>(() => makeSpeedTrial(Math.random));
  const counts = useRef({ correct: 0, wrong: 0 });
  const done = useRef(false);
  // Kept in a ref so a re-render of the parent can never restart the timer.
  const finish = useRef(onDone);
  finish.current = onDone;

  useEffect(() => {
    if (!running) return;
    const end = Date.now() + SPEED_SECONDS * 1000;
    const id = window.setInterval(() => {
      const remaining = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      setLeft(remaining);
      if (remaining === 0 && !done.current) {
        done.current = true;
        window.clearInterval(id);
        finish.current({ ...counts.current });
      }
    }, 200);
    return () => window.clearInterval(id);
  }, [running]);

  const answer = (yes: boolean) => {
    if (yes === trial.present) counts.current.correct += 1;
    else counts.current.wrong += 1;
    setTrial(makeSpeedTrial(Math.random));
  };

  if (!running) {
    return (
      <section className="panel animate-rise space-y-4 p-6">
        <p className="text-muted-foreground">{t("iq.p.how", { seconds: SPEED_SECONDS })}</p>
        <Button onClick={() => setRunning(true)}>{t("iq.p.start")}</Button>
      </section>
    );
  }

  return (
    <section className="panel space-y-5 p-6">
      <div>
        <p className="mb-1.5 text-[13px] font-bold text-muted-foreground">
          {t("iq.p.left", { seconds: left })}
        </p>
        <div className="h-1.5 overflow-hidden rounded-full bg-surface-2" aria-hidden="true">
          <div
            className="h-full origin-left rounded-full bg-primary transition-transform duration-200 ease-linear"
            style={{ transform: `scaleX(${left / SPEED_SECONDS})` }}
          />
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-6">
        <div>
          <p className="text-[13px] font-bold text-muted-foreground">{t("iq.p.target")}</p>
          <p
            className="grid size-16 place-items-center rounded-xl bg-rose text-4xl text-primary"
            aria-label={t("iq.p.target")}
          >
            {trial.target}
          </p>
        </div>
        <div className="min-w-0">
          <p className="text-[13px] font-bold text-muted-foreground">{t("iq.p.row")}</p>
          <p className="flex flex-wrap gap-2 text-4xl text-foreground">
            {trial.row.map((symbol, i) => (
              <span key={i} className="grid size-14 place-items-center rounded-xl bg-surface-2">
                {symbol}
              </span>
            ))}
          </p>
        </div>
      </div>
      <div className="flex gap-3">
        <Button size="lg" onClick={() => answer(true)}>
          {t("iq.p.yes")}
        </Button>
        <Button size="lg" variant="outline" onClick={() => answer(false)}>
          {t("iq.p.no")}
        </Button>
      </div>
    </section>
  );
}
