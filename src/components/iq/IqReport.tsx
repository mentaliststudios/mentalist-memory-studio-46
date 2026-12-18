import { Lock } from "lucide-react";

import type { AssessmentScore } from "@/lib/iq/build";
import { analyze } from "@/lib/iq/analysis";
import { useI18n } from "@/lib/i18n/preferences";
import type { TestMode } from "@/lib/iq/types";

const SECTIONS = ["composites", "shape", "domains", "focus", "plan"] as const;

/** The detailed read of a result. The quick test shows a taste; the rest comes with the full test. */
export function IqReport({ score, mode }: { score: AssessmentScore; mode: TestMode }) {
  const { t } = useI18n();
  const a = analyze(score.domains);
  if (!a) return null;

  if (mode === "quick") {
    return (
      <section aria-labelledby="iq-rep" className="space-y-4 border-t border-border pt-5">
        <h3 id="iq-rep" className="text-lg font-extrabold text-foreground">
          {t("iq.an.title")}
        </h3>
        <p className="text-sm text-foreground">
          {t(`iq.an.shape.${a.shape}` as "iq.an.shape.balanced")}
        </p>
        <ul className="grid gap-2 sm:grid-cols-2">
          {SECTIONS.map((s) => (
            <li
              key={s}
              className="flex items-center gap-2 rounded-xl border-2 border-dashed border-border px-3 py-2 text-sm text-muted-foreground"
            >
              <Lock className="size-4 shrink-0" aria-hidden="true" />
              <span>
                <span className="font-bold text-foreground">
                  {t(`iq.an.s.${s}` as "iq.an.s.plan")}
                </span>
                {" · "}
                {t("iq.an.locked")}
              </span>
            </li>
          ))}
        </ul>
      </section>
    );
  }

  return (
    <section aria-labelledby="iq-rep" className="space-y-6 border-t border-border pt-5">
      <h3 id="iq-rep" className="text-lg font-extrabold text-foreground">
        {t("iq.an.title")}
      </h3>

      <div className="space-y-2">
        <h4 className="font-extrabold text-foreground">{t("iq.an.s.composites")}</h4>
        <ul className="space-y-3">
          {a.composites.map((c) => (
            <li key={c.composite}>
              <div className="mb-1 flex justify-between text-sm font-bold text-foreground">
                <span>{t(`iq.an.c.${c.composite}` as "iq.an.c.speed")}</span>
                <span>{c.index}</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-surface-2" aria-hidden="true">
                <div
                  className="h-full origin-left rounded-full bg-primary"
                  style={{ transform: `scaleX(${c.index / 100})` }}
                />
              </div>
              <p className="mt-1 text-[13px] text-muted-foreground">
                {t(`iq.an.cText.${c.composite}.${c.tier}` as "iq.an.cText.speed.low")}
              </p>
            </li>
          ))}
        </ul>
      </div>

      <div className="space-y-1">
        <h4 className="font-extrabold text-foreground">{t("iq.an.s.shape")}</h4>
        <p className="text-sm text-foreground">
          {t(`iq.an.shape.${a.shape}` as "iq.an.shape.balanced")}{" "}
          {t("iq.an.spread", {
            n: a.spread,
            top: t(`iq.an.c.${a.strongest}` as "iq.an.c.speed"),
            low: t(`iq.an.c.${a.weakest}` as "iq.an.c.speed"),
          })}
        </p>
      </div>

      <div className="space-y-2">
        <h4 className="font-extrabold text-foreground">{t("iq.an.s.domains")}</h4>
        <ul className="space-y-2">
          {a.domains.map((d) => (
            <li key={d.domain} className="text-sm">
              <span className="font-bold text-foreground">
                {t(`iq.d.${d.domain}`)} · {d.index}
              </span>
              <span className="block text-muted-foreground">
                {t(`iq.an.d.${d.domain}.${d.tier}` as "iq.an.d.verbal.low")}
              </span>
            </li>
          ))}
        </ul>
      </div>

      <div className="space-y-2">
        <h4 className="font-extrabold text-foreground">{t("iq.an.s.focus")}</h4>
        <ul className="space-y-2">
          {a.focus.map((d) => (
            <li key={d} className="text-sm">
              <span className="font-bold text-foreground">{t(`iq.d.${d}`)}</span>
              <span className="block text-muted-foreground">
                {t(`iq.an.tip.${d}` as "iq.an.tip.verbal")}
              </span>
            </li>
          ))}
        </ul>
      </div>

      <div className="space-y-1">
        <h4 className="font-extrabold text-foreground">{t("iq.an.s.plan")}</h4>
        <ol className="list-decimal space-y-1 pl-5 text-sm text-foreground">
          <li>{t("iq.an.plan.1")}</li>
          <li>{t("iq.an.plan.2")}</li>
          <li>{t("iq.an.plan.3")}</li>
          <li>{t("iq.an.plan.4")}</li>
        </ol>
      </div>

      <p className="text-[13px] text-muted-foreground">{t("iq.an.closing")}</p>
    </section>
  );
}
