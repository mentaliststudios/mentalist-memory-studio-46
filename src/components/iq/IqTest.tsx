import { RotateCcw, Trophy, Zap } from "lucide-react";
import { useEffect, useState } from "react";

import { ChoicePart } from "@/components/iq/ChoicePart";
import { IqMethod } from "@/components/iq/IqMethod";
import { QuestHero } from "@/components/common/QuestHero";
import { MascotSays } from "@/components/common/MascotSays";
import { IqReport } from "@/components/iq/IqReport";
import { MemoryPart } from "@/components/iq/MemoryPart";
import { RecallPart } from "@/components/iq/RecallPart";
import { SpeedPart } from "@/components/iq/SpeedPart";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n/preferences";
import {
  buildChoiceParts,
  choiceIndex,
  summarize,
  weightedIndex,
  type AssessmentScore,
} from "@/lib/iq/build";
import { ShareResult } from "@/components/iq/ShareResult";
import { addResult, loadResults, saveResults, type IqResult } from "@/lib/iq/history";
import { RECALL_PAIRS, RECALL_STUDY_SECONDS } from "@/lib/iq/recall";
import { speedIndex, SPEED_SECONDS } from "@/lib/iq/speed";
import { DOMAINS, domainsFor, type Domain, type TestMode } from "@/lib/iq/types";

type Parts = ReturnType<typeof buildChoiceParts>;
type Stage =
  | { kind: "intro" }
  | { kind: "part"; at: number; running: boolean }
  | { kind: "result" };

export function IqTest() {
  const { t, locale } = useI18n();
  const [stage, setStage] = useState<Stage>({ kind: "intro" });
  const [parts, setParts] = useState<Parts | null>(null);
  const [indices, setIndices] = useState<Partial<Record<Domain, number>>>({});
  const [score, setScore] = useState<AssessmentScore | null>(null);
  const [previous, setPrevious] = useState<IqResult[]>([]);
  const [isBest, setIsBest] = useState(false);
  const [mode, setMode] = useState<TestMode>("quick");
  const order = domainsFor(mode);

  // Saved results live in this browser only; read them after mount.
  useEffect(() => setPrevious(loadResults()), []);

  const start = (next: TestMode) => {
    setMode(next);
    setParts(buildChoiceParts(Math.random, next));
    setIndices({});
    setScore(null);
    setStage({ kind: "part", at: 0, running: false });
  };

  const finishPart = (domain: Domain, index: number, at: number) => {
    const next = { ...indices, [domain]: index };
    setIndices(next);
    if (at + 1 < order.length) {
      setStage({ kind: "part", at: at + 1, running: false });
      return;
    }
    const summary = summarize(next, mode);
    const saved = loadResults();
    const result: IqResult = {
      at: Date.now(),
      overall: summary.overall,
      domains: Object.fromEntries(summary.domains.map((d) => [d.domain, d.index])) as Partial<
        Record<Domain, number>
      >,
      mode,
    };
    setIsBest(saved.length > 0 && summary.overall > Math.max(...saved.map((r) => r.overall)));
    const updated = addResult(saved, result);
    saveResults(updated);
    setPrevious(updated);
    setScore(summary);
    setStage({ kind: "result" });
  };

  if (stage.kind === "intro") {
    return (
      <div className="space-y-6">
        <QuestHero id="iq-intro" art="nox-think" title={t("iq.introTitle")} text={t("iq.how")} />

        <section aria-label={t("iq.introTitle")} className="panel animate-rise space-y-5 p-6">
          <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {DOMAINS.map((domain, i) => (
              <li key={domain} className="flex gap-3 rounded-2xl bg-surface-2 p-4">
                <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-primary text-sm font-extrabold text-primary-foreground shadow-glow">
                  {i + 1}
                </span>
                <span className="min-w-0">
                  <span className="block font-bold text-foreground">{t(`iq.d.${domain}`)}</span>
                  <span className="block text-[13px] text-muted-foreground">
                    {t(`iq.dHint.${domain}`)}
                  </span>
                  {domainsFor("quick").includes(domain) ? null : (
                    <span className="mt-1 inline-block rounded-md bg-primary/15 px-1.5 py-0.5 text-xs font-bold text-primary">
                      {t("iq.fullOnly")}
                    </span>
                  )}
                </span>
              </li>
            ))}
          </ol>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="flex flex-col gap-3 rounded-2xl border-2 border-border p-4">
              <span className="flex items-center gap-3">
                <span className="grid size-10 place-items-center rounded-xl bg-rose text-primary">
                  <Zap className="size-5" aria-hidden="true" />
                </span>
                <span className="font-extrabold text-foreground">{t("iq.mode.quick")}</span>
              </span>
              <p className="flex-1 text-sm text-muted-foreground">{t("iq.mode.quickText")}</p>
              <Button variant="soft" onClick={() => start("quick")}>
                {t("iq.start")}
              </Button>
            </div>
            <div className="flex flex-col gap-3 rounded-2xl border-2 border-primary p-4 shadow-glow">
              <span className="flex items-center gap-3">
                <span className="grid size-10 place-items-center rounded-xl bg-primary text-primary-foreground">
                  <Trophy className="size-5" aria-hidden="true" />
                </span>
                <span className="font-extrabold text-foreground">{t("iq.mode.full")}</span>
              </span>
              <p className="flex-1 text-sm text-muted-foreground">{t("iq.mode.fullText")}</p>
              <Button onClick={() => start("full")}>{t("iq.start")}</Button>
            </div>
          </div>
        </section>

        {previous.length ? (
          <section className="panel space-y-3 p-6">
            <h2 className="text-lg font-extrabold text-foreground">{t("iq.history.title")}</h2>
            <ul className="space-y-1.5 text-sm text-muted-foreground">
              {[...previous]
                .reverse()
                .slice(0, 5)
                .map((r) => (
                  <li key={r.at} className="flex justify-between gap-3">
                    <span>{new Date(r.at).toLocaleDateString(locale)}</span>
                    <span className="font-bold text-foreground">{r.overall}</span>
                  </li>
                ))}
            </ul>
          </section>
        ) : null}

        <details className="group text-xs text-muted-foreground">
          <summary className="cursor-pointer px-1 py-2 font-semibold hover:text-foreground">
            {t("iq.footer.summary")}
          </summary>
          <div className="pt-3">
            <IqMethod />
          </div>
        </details>
      </div>
    );
  }

  if (stage.kind === "part" && parts) {
    const domain = order[stage.at];
    const header = (
      <div>
        <p className="text-[13px] font-bold text-primary">
          {t("iq.partOf", { current: stage.at + 1, total: order.length })}
        </p>
        <h2 className="text-xl font-extrabold text-foreground">{t(`iq.d.${domain}`)}</h2>
      </div>
    );

    if (!stage.running) {
      return (
        <section className="panel animate-rise space-y-4 p-6">
          {header}
          <p className="text-muted-foreground">{t(`iq.dHint.${domain}`)}</p>
          <p className="text-sm text-muted-foreground">
            {domain === "speed"
              ? t("iq.count.speed", { seconds: SPEED_SECONDS })
              : domain === "memory"
                ? t("iq.count.memory", { count: 6 })
                : domain === "recall"
                  ? t("iq.count.recall", { seconds: RECALL_STUDY_SECONDS, count: RECALL_PAIRS })
                  : t("iq.count.choice", { count: parts[domain].length })}
          </p>
          <Button onClick={() => setStage({ ...stage, running: true })}>{t("iq.begin")}</Button>
        </section>
      );
    }

    return (
      <div className="space-y-4">
        <p className="text-[13px] font-bold text-primary">
          {t("iq.partOf", { current: stage.at + 1, total: order.length })} · {t(`iq.d.${domain}`)}
        </p>
        {domain === "memory" ? (
          <MemoryPart
            key={stage.at}
            onDone={(r) => finishPart(domain, weightedIndex(r), stage.at)}
          />
        ) : domain === "recall" ? (
          <RecallPart key={stage.at} onDone={(index) => finishPart(domain, index, stage.at)} />
        ) : domain === "speed" ? (
          <SpeedPart
            key={stage.at}
            onDone={(r) => finishPart(domain, speedIndex(r.correct, r.wrong), stage.at)}
          />
        ) : (
          <ChoicePart
            key={stage.at}
            items={parts[domain]}
            onDone={(answers) => finishPart(domain, choiceIndex(parts[domain], answers), stage.at)}
          />
        )}
      </div>
    );
  }

  if (stage.kind === "result" && score) {
    const last = previous.length > 1 ? previous[previous.length - 2] : null;
    return (
      <section aria-live="polite" className="panel animate-rise space-y-6 p-6">
        <div>
          <p className="text-[13px] font-bold text-primary">{t("iq.resultLabel")}</p>
          <h2 className="text-5xl font-extrabold text-foreground">{score.overall}</h2>
          <p className="mt-1 text-lg font-bold text-foreground">{t(`iq.band.${score.band}`)}</p>
          <p className="text-sm text-muted-foreground">{t(`iq.bandText.${score.band}`)}</p>
          <p className="mt-2 text-sm font-semibold text-muted-foreground">
            {last ? t("iq.last", { score: last.overall }) : ""}
            {isBest ? `${last ? " · " : ""}${t("iq.newBest")}` : ""}
          </p>
        </div>
        <ul className="space-y-3">
          {score.domains.map(({ domain, index }) => (
            <li key={domain}>
              <div className="mb-1 flex justify-between text-sm font-bold text-foreground">
                <span>{t(`iq.d.${domain}`)}</span>
                <span>{index}</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-surface-2" aria-hidden="true">
                <div
                  className="h-full origin-left rounded-full bg-primary transition-transform duration-300 ease-out"
                  style={{ transform: `scaleX(${index / 100})` }}
                />
              </div>
            </li>
          ))}
        </ul>
        <MascotSays
          group={score.overall >= 70 ? "great" : score.overall >= 40 ? "good" : "retry"}
          seed={String(previous.length)}
          mood={score.overall >= 70 ? "cheer" : "happy"}
        />
        <IqReport score={score} mode={mode} />
        <p className="text-sm text-foreground">
          {t("iq.strong", { area: t(`iq.d.${score.strongest}`) })}
          <br />
          {t("iq.weak", { area: t(`iq.d.${score.weakest}`) })}
        </p>
        <div className="flex flex-wrap gap-2">
          <Button onClick={start}>
            <RotateCcw aria-hidden="true" />
            {t("iq.again")}
          </Button>
          <ShareResult
            text={t("iq.shareText", { score: score.overall })}
            card={{
              brand: "Mentalist",
              label: t("iq.resultLabel"),
              overall: score.overall,
              band: t(`iq.band.${score.band}`),
              rows: score.domains.map((d) => ({ label: t(`iq.d.${d.domain}`), index: d.index })),
              footer: t("iq.shareFooter"),
            }}
          />
        </div>
        <p className="text-[13px] text-muted-foreground">{t("iq.resultNote")}</p>
      </section>
    );
  }

  return null;
}
