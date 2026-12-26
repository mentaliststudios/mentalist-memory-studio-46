import { ArtImage } from "@/components/common/ArtImage";
import { streakArt } from "@/lib/art";
import { Link } from "@tanstack/react-router";
import { Flame } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n/preferences";
import { cn } from "@/lib/utils";

export interface StreakDay {
  label: string;
  count: number;
  isToday: boolean;
}

interface StreakHeroProps {
  current: number;
  longest: number;
  practicedToday: boolean;
  hasSessions: boolean;
  week: StreakDay[];
}

/** The streak, big and first: how long it is, whether today is done, and this week at a glance. */
export function StreakHero({
  current,
  longest,
  practicedToday,
  hasSessions,
  week,
}: StreakHeroProps) {
  const { t, tp } = useI18n();
  const alive = current > 0;
  const days = tp("unit.day", current);

  const title = !hasSessions
    ? t("dash.sk.noneTitle")
    : !alive
      ? t("dash.sk.lapsedTitle")
      : practicedToday
        ? t("dash.sk.doneTitle", { days })
        : t("dash.sk.riskTitle", { days });
  const text = !hasSessions
    ? t("dash.sk.noneText")
    : !alive
      ? t("dash.sk.lapsedText", { best: tp("unit.day", longest) })
      : practicedToday
        ? t("dash.sk.doneText")
        : t("dash.sk.riskText");

  return (
    <section
      aria-labelledby="streak-title"
      className="panel animate-rise relative overflow-hidden p-5 ring-1 ring-primary/25 md:p-6"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -left-16 size-64 rounded-full opacity-70"
        style={{
          background:
            "radial-gradient(closest-side, color-mix(in oklab, var(--primary) 30%, transparent), transparent)",
        }}
      />
      <div className="relative flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-4">
          <ArtImage
            name={streakArt(current)}
            className={cn(
              "size-16 shrink-0 object-contain sm:size-20",
              !alive && "opacity-50 grayscale",
            )}
            fallback={
              <span
                className={cn(
                  "grid size-16 shrink-0 place-items-center rounded-2xl sm:size-20",
                  alive
                    ? "bg-primary text-primary-foreground shadow-press"
                    : "bg-surface-2 text-muted-foreground",
                )}
              >
                <Flame className="size-8 sm:size-10" aria-hidden="true" />
              </span>
            }
          />
          <div className="min-w-0">
            <p className="text-xs font-extrabold tracking-[0.14em] text-sun-foreground uppercase">
              {t("dash.stat.streak")}
            </p>
            <p className="font-display text-4xl leading-none font-extrabold text-foreground sm:text-5xl">
              {current}
              <span className="ml-2 text-lg font-bold text-muted-foreground">
                {tp("unit.day", current).replace(String(current), "").trim()}
              </span>
            </p>
            <h2 id="streak-title" className="mt-2 text-base font-extrabold text-foreground">
              {title}
            </h2>
            <p className="text-sm text-muted-foreground">{text}</p>
          </div>
        </div>

        <div className="space-y-3 md:min-w-72">
          <ol className="grid grid-cols-7 gap-1.5" aria-label={t("dash.weekPractice")}>
            {week.map((day) => (
              <li key={day.label} className="flex flex-col items-center gap-1">
                <span
                  className={cn(
                    "grid aspect-square w-full max-w-10 place-items-center rounded-lg border-2",
                    day.count
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-dashed border-border bg-background",
                    day.isToday && !day.count && "border-primary/60",
                  )}
                  aria-label={`${day.label}${day.isToday ? ` (${t("dash.todaySuffix")})` : ""}: ${
                    day.count ? tp("unit.session", day.count) : t("dash.noPractice")
                  }`}
                >
                  <Flame
                    className={cn("size-3.5", day.count ? "" : "text-border-strong")}
                    aria-hidden="true"
                  />
                </span>
                <span
                  className={cn(
                    "text-[10px] font-bold",
                    day.isToday ? "text-primary" : "text-muted-foreground",
                  )}
                >
                  {day.label}
                </span>
              </li>
            ))}
          </ol>
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs font-semibold text-muted-foreground">
              {t("dash.stat.streakBest", { best: tp("unit.day", longest) })}
            </span>
            {!practicedToday ? (
              <Button asChild size="sm">
                <Link to="/training">{t("dash.sk.cta")}</Link>
              </Button>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
