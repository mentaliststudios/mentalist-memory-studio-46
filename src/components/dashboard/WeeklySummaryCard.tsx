import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";

import type { WeekStats } from "@/lib/goals/weekly";
import { useI18n } from "@/lib/i18n/preferences";
import { cn } from "@/lib/utils";

interface Props {
  thisWeek: WeekStats;
  lastWeek: WeekStats;
}

function Delta({
  now,
  before,
  unit = "",
}: {
  now: number | null;
  before: number | null;
  unit?: string;
}) {
  if (now === null || before === null) return <Minus className="size-4" aria-hidden="true" />;
  const diff = now - before;
  const Icon = diff > 0 ? ArrowUpRight : diff < 0 ? ArrowDownRight : Minus;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-0.5 text-xs font-bold",
        diff > 0 ? "text-primary" : "text-muted-foreground",
      )}
    >
      <Icon className="size-4" aria-hidden="true" />
      {diff > 0 ? "+" : ""}
      {diff}
      {unit}
    </span>
  );
}

/** This week next to last week, so progress is visible. */
export function WeeklySummaryCard({ thisWeek, lastWeek }: Props) {
  const { t } = useI18n();
  const rows = [
    { label: t("week.sessions"), now: thisWeek.sessions, before: lastWeek.sessions, unit: "" },
    { label: t("week.minutes"), now: thisWeek.minutes, before: lastWeek.minutes, unit: "" },
    { label: t("week.days"), now: thisWeek.days, before: lastWeek.days, unit: "" },
    { label: t("week.accuracy"), now: thisWeek.accuracy, before: lastWeek.accuracy, unit: "%" },
  ];
  return (
    <section aria-labelledby="week-title" className="panel space-y-4 p-5 md:p-6">
      <div>
        <h2 id="week-title" className="text-xl font-extrabold text-foreground">
          {t("week.title")}
        </h2>
        <p className="text-sm text-muted-foreground">{t("week.vs")}</p>
      </div>
      <dl className="grid grid-cols-2 gap-3">
        {rows.map((r) => (
          <div key={r.label} className="rounded-xl bg-surface-2 p-3">
            <dt className="text-xs font-bold text-muted-foreground">{r.label}</dt>
            <dd className="mt-1 flex items-baseline justify-between gap-2">
              <span className="text-2xl font-extrabold text-foreground">
                {r.now === null ? "–" : `${r.now}${r.unit}`}
              </span>
              <Delta now={r.now} before={r.before} unit={r.unit} />
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
