import { useQuery } from "@tanstack/react-query";
import { Check } from "lucide-react";
import { useMemo } from "react";

import { techniques } from "@/config/techniques";
import { accentStyles } from "@/lib/accents";
import { useSessionUser } from "@/lib/auth/use-session-user";
import { activityQuery } from "@/lib/data/activity";
import { methodSummaryQuery } from "@/lib/data/methodItems";
import { techniqueText } from "@/lib/i18n/content";
import { useI18n } from "@/lib/i18n/preferences";
import { cn } from "@/lib/utils";

/** All methods at a glance: what is started, what is saved and what is due for review. */
export function MethodsPanel({ onOpen }: { onOpen: (id: string) => void }) {
  const { t, tt } = useI18n();
  const user = useSessionUser();
  const { data: summary = {} } = useQuery(methodSummaryQuery(user.id));
  const { data: activity } = useQuery(activityQuery(user.id));

  const practiced = useMemo(() => {
    const ids = new Set((activity?.sessions ?? []).map((s) => s.activity_key));
    if ((activity?.palaceCount ?? 0) > 0) ids.add("memory-palace");
    return ids;
  }, [activity]);

  const totals = useMemo(() => {
    let saved = 0;
    let due = 0;
    for (const entry of Object.values(summary)) {
      saved += entry.saved;
      due += entry.due;
    }
    return { saved, due };
  }, [summary]);
  const started = techniques.filter((x) => practiced.has(x.id) || (summary[x.id]?.saved ?? 0) > 0);

  return (
    <section
      aria-labelledby="methods-panel"
      className="panel relative overflow-hidden bg-hero p-5 ring-1 ring-primary/20 md:p-6"
    >
      <div className="pointer-events-none absolute inset-0 bg-dots opacity-40" aria-hidden="true" />
      <div className="relative space-y-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 id="methods-panel" className="text-xl font-extrabold text-foreground md:text-2xl">
              {t("lib.panel.title")}
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {t("lib.panel.text", { count: techniques.length })}
            </p>
          </div>
          <dl className="grid grid-cols-3 gap-2 sm:gap-3">
            {[
              [t("lib.panel.started"), `${started.length}/${techniques.length}`],
              [t("lib.panel.saved"), String(totals.saved)],
              [t("lib.panel.due"), String(totals.due)],
            ].map(([label, value]) => (
              <div key={label} className="rounded-xl bg-card/80 px-3 py-2 text-center">
                <dd className="font-display text-xl font-extrabold text-foreground">{value}</dd>
                <dt className="text-[11px] font-semibold text-muted-foreground">{label}</dt>
              </div>
            ))}
          </dl>
        </div>

        <ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {techniques.map((x) => {
            const entry = summary[x.id];
            const isStarted = practiced.has(x.id) || (entry?.saved ?? 0) > 0;
            const Icon = x.icon;
            return (
              <li key={x.id}>
                <button
                  type="button"
                  onClick={() => onOpen(x.id)}
                  className="group flex h-full w-full flex-col items-start gap-2 rounded-2xl border border-border bg-card/90 p-3 text-left transition-[transform,box-shadow,border-color] duration-200 ease-out hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-lift active:scale-[0.98]"
                >
                  <span className="flex w-full items-start justify-between">
                    <span
                      className={cn(
                        "grid size-10 place-items-center rounded-xl",
                        accentStyles[x.accent].icon,
                      )}
                    >
                      <Icon className="size-5" aria-hidden="true" />
                    </span>
                    {isStarted ? (
                      <span className="grid size-5 place-items-center rounded-full bg-primary text-primary-foreground">
                        <Check className="size-3" aria-hidden="true" />
                        <span className="sr-only">{t("lib.panel.practicedTag")}</span>
                      </span>
                    ) : null}
                  </span>
                  <span className="font-display text-sm leading-tight font-extrabold text-foreground">
                    {techniqueText(tt, x).name}
                  </span>
                  <span
                    className={cn(
                      "text-xs font-semibold",
                      (entry?.due ?? 0) > 0 ? "text-primary" : "text-muted-foreground",
                    )}
                  >
                    {entry && entry.saved > 0
                      ? entry.due > 0
                        ? t("card.savedDue", { saved: entry.saved, due: entry.due })
                        : t("card.saved", { saved: entry.saved })
                      : isStarted
                        ? t("lib.panel.practicedTag")
                        : t("lib.panel.notStarted")}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
