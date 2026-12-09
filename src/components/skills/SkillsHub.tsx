import { Link } from "@tanstack/react-router";
import { Brain, Calculator, Eye } from "lucide-react";
import { useEffect, useState } from "react";

import { CalcGame } from "@/components/skills/CalcGame";
import { ObservationGame } from "@/components/skills/ObservationGame";
import { Stars } from "@/components/training/Stars";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n/preferences";
import { starsFor } from "@/lib/training/mastery";
import { SKILL_LEVELS, type SkillLevel } from "@/lib/skills/observation";
import {
  emptyBest,
  loadBest,
  recordBest,
  saveBest,
  type SkillBest,
  type SkillId,
} from "@/lib/skills/progress";

interface Outcome {
  skill: SkillId;
  level: SkillLevel;
  percent: number;
  correct: number;
  total: number;
  seconds?: number;
  isNew: boolean;
}

const ICONS = { observation: Eye, calc: Calculator } as const;

export function SkillsHub() {
  const { t } = useI18n();
  const [best, setBest] = useState<SkillBest>(emptyBest);
  const [playing, setPlaying] = useState<{ skill: SkillId; level: SkillLevel } | null>(null);
  const [outcome, setOutcome] = useState<Outcome | null>(null);

  useEffect(() => setBest(loadBest()), []);

  const finish = (
    skill: SkillId,
    level: SkillLevel,
    result: { correct: number; total: number; seconds?: number },
  ) => {
    const percent = Math.round((result.correct / result.total) * 100);
    const { best: updated, isNew } = recordBest(loadBest(), skill, level, percent);
    saveBest(updated);
    setBest(updated);
    setPlaying(null);
    setOutcome({ skill, level, percent, isNew, ...result });
  };

  if (playing) {
    const { skill, level } = playing;
    return (
      <div className="space-y-4">
        <Button variant="ghost" size="sm" onClick={() => setPlaying(null)}>
          {t("sk.leave")}
        </Button>
        {skill === "observation" ? (
          <ObservationGame level={level} onFinish={(r) => finish(skill, level, r)} />
        ) : (
          <CalcGame level={level} onFinish={(r) => finish(skill, level, r)} />
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {outcome ? (
        <section aria-live="polite" className="panel animate-rise space-y-3 p-6">
          <p className="text-[13px] font-bold text-primary">
            {t(`sk.${outcome.skill}.title`)} · {t(`sk.level.${outcome.level}`)}
          </p>
          <p className="text-4xl font-extrabold text-foreground">{outcome.percent}%</p>
          <p className="text-sm font-semibold text-muted-foreground">
            {t("sk.result.correct", { correct: outcome.correct, total: outcome.total })}
            {outcome.seconds !== undefined
              ? ` · ${t("sk.result.time", { seconds: outcome.seconds })}`
              : ""}
            {outcome.isNew ? ` · ${t("sk.result.new")}` : ""}
          </p>
          <div className="flex flex-wrap gap-2">
            <Button onClick={() => setPlaying({ skill: outcome.skill, level: outcome.level })}>
              {t("sk.result.again")}
            </Button>
            <Button variant="ghost" onClick={() => setOutcome(null)}>
              {t("sk.result.back")}
            </Button>
          </div>
        </section>
      ) : null}

      <div className="grid gap-5 lg:grid-cols-2">
        {(["observation", "calc"] as const).map((skill) => {
          const Icon = ICONS[skill];
          return (
            <section key={skill} className="panel space-y-4 p-6">
              <div className="flex items-start gap-3">
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-rose text-primary">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="text-lg font-extrabold text-foreground">
                    {t(`sk.${skill}.title`)}
                  </h2>
                  <p className="text-sm text-muted-foreground">{t(`sk.${skill}.desc`)}</p>
                </div>
              </div>
              <ul className="grid gap-2 sm:grid-cols-3">
                {SKILL_LEVELS.map((level) => {
                  const score = best[skill][level];
                  const stars = starsFor(score);
                  return (
                    <li key={level}>
                      <button
                        type="button"
                        onClick={() => {
                          setOutcome(null);
                          setPlaying({ skill, level });
                        }}
                        className="flex w-full flex-col gap-1 rounded-xl border-2 border-border bg-card p-3 text-left transition-colors hover:border-primary focus-visible:ring-4 focus-visible:ring-primary/25 focus-visible:outline-none"
                      >
                        <span className="text-sm font-bold text-foreground">
                          {t(`sk.level.${level}`)}
                        </span>
                        <Stars count={stars} label={t("sk.stars", { count: stars })} />
                        <span className="text-xs text-muted-foreground">
                          {score === undefined ? t("sk.noBest") : t("sk.best", { pct: score })}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
      </div>

      <section className="panel flex flex-wrap items-center gap-4 p-6">
        <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-rose text-primary">
          <Brain className="size-5" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="text-lg font-extrabold text-foreground">{t("sk.think.title")}</h2>
          <p className="text-sm text-muted-foreground">{t("sk.think.desc")}</p>
        </div>
        <Button asChild variant="soft">
          <Link to="/iq-test">{t("sk.think.open")}</Link>
        </Button>
      </section>
    </div>
  );
}
