import { promotions, divisionState } from "@/lib/training/division";
import { ComebackCard } from "@/components/dashboard/ComebackCard";
import { comebackState } from "@/lib/goals/comeback";
import { BoostCard } from "@/components/dashboard/BoostCard";
import { ChestsCard } from "@/components/dashboard/ChestsCard";
import { CoinShopCard } from "@/components/dashboard/CoinShopCard";
import { DailyQuestsCard } from "@/components/dashboard/DailyQuestsCard";
import { MascotSays } from "@/components/common/MascotSays";
import { MindTrickCard } from "@/components/dashboard/MindTrickCard";
import { DailyGoalCard } from "@/components/dashboard/DailyGoalCard";
import { WeeklySummaryCard } from "@/components/dashboard/WeeklySummaryCard";
import { FeaturedChallenges } from "@/components/dashboard/FeaturedChallenges";
import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo } from "react";
import {
  ArrowRight,
  Castle,
  CircleCheck,
  Clock,
  Flame,
  Lightbulb,
  Play,
  RotateCcw,
  Sprout,
  Target,
} from "lucide-react";

import { LevelCard } from "@/components/achievements/LevelCard";
import { evaluateAchievements, levelFor, metricValues } from "@/lib/achievements";
import { StreakHero } from "@/components/dashboard/StreakHero";
import { ContinuePalace } from "@/components/dashboard/ContinuePalace";
import { MemoryTip } from "@/components/dashboard/MemoryTip";
import { MethodsStrip } from "@/components/dashboard/MethodsStrip";
import { PalaceHero } from "@/components/art/PalaceHero";
import { EmptyState } from "@/components/common/EmptyState";
import { PageError, PageLoading } from "@/components/common/PageStatus";
import { ReviewPanel } from "@/components/palace/ReviewPanel";
import { ProgressIndicator } from "@/components/common/ProgressIndicator";
import { QuickAction } from "@/components/common/QuickAction";
import { SectionHeader } from "@/components/common/SectionHeader";
import { StatPlaceholder } from "@/components/common/StatPlaceholder";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { NavigationPath } from "@/config/navigation";
import { techniques } from "@/config/techniques";
import { trainingCategories } from "@/config/training";
import { accentStyles, type Accent } from "@/lib/accents";
import { useSessionUser } from "@/lib/auth/use-session-user";
import { activityQuery, type ActivitySnapshot } from "@/lib/data/activity";
import { myProfileQuery } from "@/lib/data/profile";
import { currentStreak, formatDuration, formatShortDate, weekKeys } from "@/lib/data/stats";
import { summarizePractice } from "@/lib/data/summary";
import { coinsEarned, extraXp, walletStore } from "@/lib/goals/coins";
import { freezeStore } from "@/lib/goals/freeze";
import { weeklySummary } from "@/lib/goals/weekly";
import { weekdayLabels } from "@/lib/i18n/format";
import { useI18n } from "@/lib/i18n/preferences";
import type { MessageKey } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard — Mentalist" },
      {
        name: "description",
        content:
          "Your Mentalist home: start a Memory Palace, train your memory and explore techniques.",
      },
      { property: "og:title", content: "Dashboard — Mentalist" },
      {
        property: "og:description",
        content:
          "Make your memory extraordinary with daily practice, Memory Palaces and smart techniques.",
      },
    ],
  }),
  loader: ({ context }) =>
    Promise.all([
      context.queryClient.ensureQueryData(myProfileQuery(context.user.id)),
      context.queryClient.ensureQueryData(activityQuery(context.user.id)),
    ]),
  pendingComponent: PageLoading,
  errorComponent: PageError,
  component: DashboardPage,
});

interface ActivityEntry {
  id: string;
  kind: "session" | "palace";
  title: string;
  at: string;
}

function recentEntries(
  snapshot: ActivitySnapshot,
  t: (key: MessageKey, params?: Record<string, string | number>) => string,
  tt: (key: string, fallback: string) => string,
): ActivityEntry[] {
  const sessions = snapshot.sessions.slice(0, 5).map<ActivityEntry>((s) => ({
    id: `s-${s.id}`,
    kind: "session",
    title: trainingCategories.find((c) => c.id === s.activity_key)?.name
      ? t("dash.finished", {
          name: trainingCategories.find((c) => c.id === s.activity_key)?.name ?? "",
        })
      : techniques.find((x) => x.id === s.activity_key)
        ? t("dash.finished", {
            name: tt(
              `tech.${s.activity_key}.name`,
              techniques.find((x) => x.id === s.activity_key)?.name ?? "",
            ),
          })
        : t("dash.finished", { name: t("dash.finishedFallback") }),
    at: s.completed_at,
  }));
  const palaces = snapshot.recentPalaces.map<ActivityEntry>((p) => ({
    id: `p-${p.id}`,
    kind: "palace",
    title: t("dash.created", { name: p.name }),
    at: p.created_at,
  }));
  return [...sessions, ...palaces].sort((a, b) => b.at.localeCompare(a.at)).slice(0, 5);
}

const firstSteps: {
  title: MessageKey;
  description: MessageKey;
  to: NavigationPath;
  accent: Accent;
}[] = [
  {
    title: "dash.step1.title",
    description: "dash.step1.text",
    to: "/techniques",
    accent: "brand",
  },
  {
    title: "dash.step2.title",
    description: "dash.step2.text",
    to: "/memory-palace",
    accent: "mint",
  },
  {
    title: "dash.step3.title",
    description: "dash.step3.text",
    to: "/training",
    accent: "sun",
  },
];

function DashboardPage() {
  const user = useSessionUser();
  const { t, tt, tp, locale } = useI18n();
  const weekDays = weekdayLabels(locale);
  const { data: profile } = useSuspenseQuery(myProfileQuery(user.id));
  const { data: activity } = useSuspenseQuery(activityQuery(user.id));
  const timeZone = profile?.timezone ?? "UTC";
  const summary = useMemo(() => summarizePractice(activity, timeZone), [activity, timeZone]);
  const week = weekKeys(summary.today);
  const [frozen] = freezeStore.useValue();
  const [wallet] = walletStore.useValue();
  // A frozen day keeps the streak alive; it does not count as a practice day anywhere else.
  const streak = useMemo(
    () =>
      currentStreak(
        new Set([...summary.practiceDays.keys(), ...frozen, ...wallet.repaired]),
        summary.today,
      ),
    [summary, frozen, wallet.repaired],
  );
  const weekly = useMemo(
    () => weeklySummary(activity.sessions, timeZone, summary.today),
    [activity, timeZone, summary.today],
  );
  const entries = recentEntries(activity, t, tt);
  const firstName = profile?.display_name?.trim().split(/\s+/)[0] ?? null;
  const hasSessions = summary.sessionCount > 0;
  const values = metricValues(summary, activity);
  const achievementsEarned = evaluateAchievements(values).filter((x) => x.earned).length;
  const comeback = comebackState(summary.practiceDays, summary.today);
  const level = levelFor(values, achievementsEarned, extraXp(wallet, activity.sessions));
  const coins = coinsEarned(activity.sessions, achievementsEarned, summary.dailyDays);
  const practicedWithRepairs = useMemo(
    () => new Set([...summary.practiceDays.keys(), ...wallet.repaired]),
    [summary, wallet.repaired],
  );

  return (
    <div className="space-y-10 md:space-y-12">
      <MascotSays group="daily" seed={summary.today} />

      <StreakHero
        current={streak}
        longest={summary.longestStreak}
        practicedToday={summary.practiceDays.has(summary.today)}
        hasSessions={hasSessions}
        week={weekDays.map((label, index) => {
          const key = week[index] ?? "";
          return {
            label,
            count: summary.practiceDays.get(key) ?? 0,
            isToday: key === summary.today,
          };
        })}
      />

      <div className="grid gap-5 md:grid-cols-2">
        <DailyGoalCard
          done={summary.practiceDays.get(summary.today) ?? 0}
          today={summary.today}
          practicedDays={practicedWithRepairs}
        />
        <WeeklySummaryCard {...weekly} />
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <DailyQuestsCard sessions={activity.sessions} timeZone={timeZone} today={summary.today} />
        <CoinShopCard earned={coins} today={summary.today} practicedDays={practicedWithRepairs} />
      </div>

      {comeback.waiting !== null ? <ComebackCard days={comeback.waiting} /> : null}

      <BoostCard earned={coins} />

      <ChestsCard
        streakBest={summary.longestStreak}
        weeksCleared={summary.weeksCleared}
        achievements={achievementsEarned}
        promotions={promotions(divisionState(activity.sessions, timeZone, summary.today))}
        returns={comeback.returns}
      />

      <MindTrickCard today={summary.today} />

      <LevelCard info={level} />

      {/* Welcome */}
      <section
        aria-labelledby="welcome-title"
        className="relative animate-rise overflow-hidden rounded-3xl border border-rose bg-hero"
      >
        <div className="pointer-events-none absolute inset-0 bg-dots opacity-50" />
        <div className="relative grid items-center gap-2 md:grid-cols-[1.15fr_1fr]">
          <div className="order-2 p-6 pt-0 md:order-1 md:p-10 md:pr-0">
            <Badge variant="outline" className="bg-card/70">
              <Sprout aria-hidden="true" />{" "}
              {firstName ? t("dash.welcomeNamed", { name: firstName }) : t("dash.welcome")}
            </Badge>
            <h1
              id="welcome-title"
              className="mt-4 text-3xl leading-[1.05] font-extrabold text-foreground sm:text-4xl lg:text-5xl"
            >
              {t("dash.heroA")} <span className="text-primary">{t("dash.heroB")}</span>
            </h1>
            <p className="mt-4 max-w-md text-base leading-relaxed text-muted-foreground">
              {t("dash.heroText")}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link to="/memory-palace">
                  <Castle aria-hidden="true" /> {t("dash.buildPalace")}
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link to="/training">{t("dash.startTraining")}</Link>
              </Button>
            </div>
          </div>
          <div className="order-1 flex justify-center px-6 pt-6 md:order-2 md:p-6">
            <PalaceHero className="h-48 animate-float sm:h-56 md:h-72 lg:h-80" />
          </div>
        </div>
      </section>

      <FeaturedChallenges />

      {/* Quick actions */}
      <section aria-labelledby="quick-actions">
        <SectionHeader id="quick-actions" title={t("dash.jump")} />
        <div className="stagger grid gap-3 sm:grid-cols-3 sm:gap-4">
          <QuickAction
            to="/memory-palace"
            icon={Castle}
            title={t("dash.qa.palace.title")}
            description={t("dash.qa.palace.text")}
            accent="brand"
          />
          <QuickAction
            to="/training"
            icon={Target}
            title={t("dash.qa.training.title")}
            description={t("dash.qa.training.text")}
            accent="mint"
          />
          <QuickAction
            to="/techniques"
            icon={Lightbulb}
            title={t("dash.qa.techniques.title")}
            description={t("dash.qa.techniques.text")}
            accent="sun"
          />
        </div>
      </section>

      <div className="stagger grid gap-5 md:grid-cols-2">
        <ContinuePalace userId={user.id} timeZone={timeZone} />
        <MemoryTip />
      </div>

      <ReviewPanel userId={user.id} />

      <MethodsStrip />

      {/* Daily practice + overview */}
      <div className="grid gap-5 lg:grid-cols-5">
        <section aria-labelledby="daily-practice" className="panel p-5 md:p-6 lg:col-span-3">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-extrabold tracking-[0.14em] text-sun-foreground uppercase">
                {t("dash.daily")}
              </p>
              <h2
                id="daily-practice"
                className="mt-1 text-xl font-extrabold text-foreground md:text-2xl"
              >
                {t("dash.dailyTitle")}
              </h2>
              <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
                {t("dash.dailyText")}
              </p>
            </div>
            <ProgressIndicator
              variant="ring"
              value={null}
              label={t("dash.todayPractice")}
              className="hidden sm:grid"
            />
          </div>

          <ol
            className="mt-6 grid grid-cols-7 gap-1.5 sm:gap-3"
            aria-label={t("dash.weekPractice")}
          >
            {weekDays.map((day, index) => {
              const key = week[index] ?? "";
              const count = summary.practiceDays.get(key) ?? 0;
              const isToday = key === summary.today;
              return (
                <li key={day} className="flex flex-col items-center gap-2">
                  <span
                    className={cn(
                      "grid aspect-square w-full max-w-12 place-items-center rounded-xl border-2",
                      count
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-dashed border-border bg-background",
                      isToday && !count && "border-primary/50",
                    )}
                    aria-label={`${day}${isToday ? ` (${t("dash.todaySuffix")})` : ""}: ${
                      count ? tp("unit.session", count) : t("dash.noPractice")
                    }`}
                  >
                    <Flame
                      className={cn("size-4", count ? "" : "text-border-strong")}
                      aria-hidden="true"
                    />
                  </span>
                  <span
                    className={cn(
                      "text-[11px] font-bold",
                      isToday ? "text-primary" : "text-muted-foreground",
                    )}
                  >
                    {day}
                  </span>
                </li>
              );
            })}
          </ol>

          <p className="mt-5 flex items-center gap-2 rounded-xl bg-surface-2 px-3 py-2.5 text-[13px] text-muted-foreground">
            <Sprout className="size-4 shrink-0 text-primary" aria-hidden="true" />
            {hasSessions ? t("dash.daysLight") : t("dash.daysLightEmpty")}
          </p>
        </section>

        <section aria-labelledby="practice-overview" className="lg:col-span-2">
          <h2 id="practice-overview" className="sr-only">
            {t("dash.overview")}
          </h2>
          <div className="grid h-full grid-cols-2 gap-3 sm:gap-4">
            <StatPlaceholder
              icon={Play}
              label={t("dash.stat.sessions")}
              hint={t("dash.stat.sessionsHint")}
              value={hasSessions ? String(summary.sessionCount) : null}
              valueHint={t("dash.stat.sessionsValue")}
              accent="brand"
            />
            <StatPlaceholder
              icon={RotateCcw}
              label={t("dash.stat.reviews")}
              hint={t("dash.stat.reviewsHint")}
              value={activity.scheduledItemCount ? String(activity.reviewsDue) : null}
              valueHint={t("dash.stat.reviewsValue")}
              accent="mint"
            />
            <StatPlaceholder
              icon={Clock}
              label={t("dash.stat.time")}
              hint={t("dash.stat.timeHint")}
              value={summary.totalSeconds > 0 ? formatDuration(summary.totalSeconds) : null}
              valueHint={t("dash.stat.timeValue")}
              accent="sun"
            />
            <StatPlaceholder
              icon={Flame}
              label={t("dash.stat.streak")}
              hint={t("dash.stat.streakHint")}
              value={hasSessions ? tp("unit.day", summary.currentStreak) : null}
              valueHint={t("dash.stat.streakBest", { best: tp("unit.day", summary.longestStreak) })}
              accent="blush"
            />
          </div>
        </section>
      </div>

      {/* Start here + recent activity */}
      <div className="grid gap-5 lg:grid-cols-5">
        <section aria-labelledby="start-here" className="panel p-5 md:p-6 lg:col-span-3">
          <SectionHeader
            id="start-here"
            title={t("dash.steps")}
            description={t("dash.stepsText")}
          />
          <ol className="relative space-y-3">
            <span
              className="absolute top-6 bottom-6 left-[1.4rem] w-0.5 rounded-full bg-border"
              aria-hidden="true"
            />
            {firstSteps.map((step, index) => (
              <li key={step.title} className="relative">
                <Link
                  to={step.to}
                  className="group flex items-center gap-4 rounded-2xl p-1.5 pr-3 transition-colors hover:bg-surface-2"
                >
                  <span
                    className={cn(
                      "relative grid size-11 shrink-0 place-items-center rounded-full border-4 border-card font-display text-base font-extrabold",
                      accentStyles[step.accent].icon,
                    )}
                  >
                    {index + 1}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-2 font-bold text-foreground">
                      {t(step.title)}
                      {index === 0 && <Badge variant="soft">{t("dash.startHere")}</Badge>}
                    </span>
                    <span className="block text-sm text-muted-foreground">
                      {t(step.description)}
                    </span>
                  </span>
                  <ArrowRight
                    className="size-5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-primary"
                    aria-hidden="true"
                  />
                </Link>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="recent-activity" className="lg:col-span-2">
          <SectionHeader id="recent-activity" title={t("dash.recent")} />
          {entries.length ? (
            <ul className="panel divide-y divide-border p-2">
              {entries.map((entry) => (
                <li key={entry.id} className="flex items-center gap-3 p-3">
                  <span
                    className={cn(
                      "grid size-9 shrink-0 place-items-center rounded-xl",
                      accentStyles[entry.kind === "palace" ? "brand" : "mint"].icon,
                    )}
                  >
                    {entry.kind === "palace" ? (
                      <Castle className="size-4" aria-hidden="true" />
                    ) : (
                      <CircleCheck className="size-4" aria-hidden="true" />
                    )}
                  </span>
                  <span className="min-w-0 flex-1 truncate text-sm font-bold text-foreground">
                    {entry.title}
                  </span>
                  <span className="shrink-0 text-xs text-muted-foreground">
                    {formatShortDate(entry.at, timeZone)}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState
              icon={Sprout}
              accent="mint"
              title={t("dash.noMemories")}
              description={t("dash.noMemoriesText")}
              action={
                <Button asChild variant="soft">
                  <Link to="/training">{t("dash.startPracticing")}</Link>
                </Button>
              }
            />
          )}
        </section>
      </div>
    </div>
  );
}
