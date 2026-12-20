import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { ArrowRight, Target, Trophy, Gauge, MousePointerClick } from "lucide-react";
import { useState } from "react";

import { PageHeader } from "@/components/common/PageHeader";
import { IllustrationContainer } from "@/components/common/IllustrationContainer";
import { RankingCard } from "@/components/training/RankingCard";
import { TrailsSection } from "@/components/training/TrailsSection";
import { DailyWorkout } from "@/components/training/DailyWorkout";
import { CustomGoalsCard } from "@/components/training/CustomGoalsCard";
import { ReinforceCard } from "@/components/training/ReinforceCard";
import { DivisionCard } from "@/components/training/DivisionCard";
import { WeeklyChallenges } from "@/components/training/WeeklyChallenges";
import { TrainingDialog } from "@/components/training/TrainingDialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  trainingCategories,
  type TrainingCategory,
  type TrainingCategoryId,
} from "@/config/training";
import { accentStyles } from "@/lib/accents";
import { trainingText } from "@/lib/i18n/content";
import { Stars } from "@/components/training/Stars";
import { useSessionUser } from "@/lib/auth/use-session-user";
import { activityQuery } from "@/lib/data/activity";
import { highestTierCleared } from "@/lib/training/tiers";
import {
  LEVEL_ORDER,
  MAX_STARS,
  bestByLevel,
  recommendedLevel,
  starsFor,
  totalStars,
  type BestByLevel,
} from "@/lib/training/mastery";
import { useI18n } from "@/lib/i18n/preferences";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/training")({
  head: () => ({
    meta: [
      { title: "Memory Training — Mentalist" },
      {
        name: "description",
        content:
          "Train visual, sequence, word and association memory with friendly, focused exercises.",
      },
      { property: "og:title", content: "Memory Training — Mentalist" },
      {
        property: "og:description",
        content: "A playful training hub for visual, sequence, word and association memory.",
      },
    ],
  }),
  component: TrainingPage,
});

const howItWorks = [
  { icon: MousePointerClick, label: "tr.how.pick" },
  { icon: Gauge, label: "tr.how.level" },
  { icon: Trophy, label: "tr.how.beat" },
] as const;

/* Decorative mini visuals — each category gets its own identity. */
function VisualMemoryArt() {
  const lit = new Set([1, 6, 8, 13]);
  const tones = ["bg-primary", "bg-mint", "bg-sun", "bg-primary-glow"];
  let tone = 0;
  return (
    <div className="grid h-full place-items-center p-5">
      <div className="grid grid-cols-4 gap-2">
        {Array.from({ length: 16 }, (_, i) => (
          <span
            key={i}
            className={cn(
              "size-7 rounded-lg sm:size-8",
              lit.has(i) ? tones[tone++ % tones.length] : "bg-card/80",
            )}
          />
        ))}
      </div>
    </div>
  );
}

function SequenceArt() {
  const digits = ["3", "8", "1"];
  return (
    <div className="flex h-full items-center justify-center gap-1.5 p-5 sm:gap-2">
      {digits.map((d, i) => (
        <span key={i} className="flex items-center gap-1.5 sm:gap-2">
          <span className="grid size-10 place-items-center rounded-xl bg-card font-display text-lg font-extrabold text-mint-foreground shadow-soft sm:size-11">
            {d}
          </span>
          <ArrowRight className="size-4 text-mint-foreground/60" />
        </span>
      ))}
      <span className="grid size-10 place-items-center rounded-xl border-2 border-dashed border-mint-foreground/40 font-display text-lg font-extrabold text-mint-foreground sm:size-11">
        ?
      </span>
    </div>
  );
}

function WordsArt() {
  const { tt } = useI18n();
  const tilt = ["-rotate-3", "rotate-2", "rotate-1", "-rotate-2", "rotate-3"];
  const names = tt("art.words", "lantern|violin|maple|comet|harbor").split("|");
  const words = names.map((w, i) => ({ w, c: tilt[i % tilt.length] ?? "" }));
  return (
    <div className="flex h-full flex-wrap content-center items-center justify-center gap-2 p-5">
      {words.map(({ w, c }) => (
        <span
          key={w}
          className={cn(
            "rounded-lg bg-card px-3 py-1.5 text-sm font-bold text-sun-foreground shadow-soft",
            c,
          )}
        >
          {w}
        </span>
      ))}
    </div>
  );
}

function AssociationArt() {
  const { tt } = useI18n();
  const [cue = "", partner = ""] = tt("art.pair", "Kangaroo|Pocket watch").split("|");
  return (
    <div className="flex h-full items-center justify-center gap-2 p-5">
      <span className="rounded-xl bg-card px-3 py-2 text-sm font-bold text-blush-foreground shadow-soft">
        {cue}
      </span>
      <span className="h-0.5 w-6 rounded-full bg-blush-foreground/40 sm:w-10" />
      <span className="grid size-9 place-items-center rounded-full bg-blush-foreground text-primary-foreground">
        <span className="text-xs font-extrabold">+</span>
      </span>
      <span className="h-0.5 w-6 rounded-full bg-blush-foreground/40 sm:w-10" />
      <span className="rounded-xl bg-card px-3 py-2 text-sm font-bold text-blush-foreground shadow-soft">
        {partner}
      </span>
    </div>
  );
}

function PatternArt() {
  const lit = [0, 4, 8];
  return (
    <div className="flex h-full items-center justify-center p-5">
      <div className="grid grid-cols-3 gap-1.5">
        {Array.from({ length: 9 }, (_, i) => (
          <span
            key={i}
            className={cn(
              "size-9 rounded-lg shadow-soft sm:size-10",
              lit.includes(i) ? "bg-sun-foreground" : "bg-card",
            )}
          />
        ))}
      </div>
    </div>
  );
}

function NamesArt() {
  const { tt } = useI18n();
  const [name = "", job = ""] = tt("art.names", "Ana|baker").split("|");
  return (
    <div className="flex h-full items-center justify-center gap-3 p-5">
      <span className="grid size-12 place-items-center rounded-full bg-card font-display text-xl font-extrabold text-primary shadow-soft">
        {name.charAt(0)}
      </span>
      <span className="rounded-xl bg-card px-3 py-2 text-sm font-bold text-foreground shadow-soft">
        {name} · {job}
      </span>
    </div>
  );
}

function MatchArt() {
  const faces = ["🍎", "?", "🌙", "?", "🍎", "🌙"];
  return (
    <div className="grid h-full place-items-center p-5">
      <div className="grid grid-cols-3 gap-2">
        {faces.map((f, i) => (
          <span
            key={i}
            className="grid size-11 place-items-center rounded-xl bg-card text-xl font-extrabold text-mint-foreground shadow-soft sm:size-12"
          >
            {f}
          </span>
        ))}
      </div>
    </div>
  );
}

function MissingArt() {
  const { tt } = useI18n();
  const words = tt("art.words", "lantern|violin|maple|comet|harbor").split("|").slice(0, 4);
  return (
    <div className="flex h-full flex-wrap content-center items-center justify-center gap-2 p-5">
      {words.map((w, i) =>
        i === 2 ? (
          <span
            key={w}
            className="rounded-lg border-2 border-dashed border-blush-foreground/50 px-6 py-1.5 text-sm font-bold text-blush-foreground"
          >
            ?
          </span>
        ) : (
          <span
            key={w}
            className="rounded-lg bg-card px-3 py-1.5 text-sm font-bold text-blush-foreground shadow-soft"
          >
            {w}
          </span>
        ),
      )}
    </div>
  );
}

function OrderArt() {
  const { tt } = useI18n();
  const words = tt("art.words", "lantern|violin|maple|comet|harbor").split("|").slice(0, 4);
  return (
    <div className="flex h-full flex-wrap content-center items-center justify-center gap-2 p-5">
      {words.map((w, i) => (
        <span
          key={w}
          className="rounded-lg bg-card px-3 py-1.5 text-sm font-bold text-sun-foreground shadow-soft"
        >
          <span className="mr-1.5 text-primary">{i + 1}</span>
          {w}
        </span>
      ))}
    </div>
  );
}

function StoryArt() {
  return (
    <div className="grid h-full place-items-center p-5">
      <div className="w-full max-w-48 space-y-2 rounded-xl bg-card p-3 shadow-soft">
        <div className="h-2 w-4/5 rounded-full bg-primary/60" />
        <div className="h-2 w-full rounded-full bg-border" />
        <div className="h-2 w-11/12 rounded-full bg-border" />
        <div className="h-2 w-3/5 rounded-full bg-border" />
      </div>
    </div>
  );
}

function CodesArt() {
  const { tt } = useI18n();
  const words = tt("art.words", "lantern|violin|maple|comet|harbor").split("|").slice(0, 3);
  const codes = ["27", "84", "51"];
  return (
    <div className="grid h-full place-items-center p-5">
      <ul className="w-full max-w-48 space-y-2">
        {words.map((w, i) => (
          <li
            key={w}
            className="flex items-center justify-between rounded-lg bg-card px-3 py-1.5 text-sm font-bold text-foreground shadow-soft"
          >
            <span>{w}</span>
            <span className="font-display text-lg text-primary">{codes[i]}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function CountArt() {
  const on = new Set([1, 4, 6, 10, 13, 15]);
  return (
    <div className="grid h-full place-items-center p-5">
      <div className="grid w-full max-w-40 grid-cols-4 gap-2">
        {Array.from({ length: 16 }, (_, i) => (
          <span
            key={i}
            className={`aspect-square rounded-full ${on.has(i) ? "bg-primary" : "bg-card"}`}
          />
        ))}
      </div>
    </div>
  );
}

function ReverseArt() {
  return (
    <div className="grid h-full place-items-center p-5">
      <div className="flex w-full max-w-48 items-center justify-between gap-2">
        {[3, 2, 1].map((n) => (
          <span
            key={n}
            className="grid size-12 place-items-center rounded-xl bg-card font-display text-xl text-primary shadow-soft"
          >
            {n}
          </span>
        ))}
      </div>
    </div>
  );
}

const art: Record<TrainingCategoryId, () => React.JSX.Element> = {
  visual: VisualMemoryArt,
  sequence: SequenceArt,
  words: WordsArt,
  association: AssociationArt,
  pattern: PatternArt,
  names: NamesArt,
  match: MatchArt,
  missing: MissingArt,
  order: OrderArt,
  codes: CodesArt,
  story: StoryArt,
  count: CountArt,
  reverse: ReverseArt,
};

function TrainingCard({
  category,
  best,
  cleared,
  onStart,
}: {
  category: TrainingCategory;
  best: BestByLevel;
  cleared: number;
  onStart: (id: TrainingCategoryId) => void;
}) {
  const { t, tt } = useI18n();
  const text = trainingText(tt, category);
  const Art = art[category.id];
  const styles = accentStyles[category.accent];
  const next = recommendedLevel(best);
  return (
    <article className="group panel flex flex-col overflow-hidden p-2 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lift">
      <IllustrationContainer accent={category.accent} className="h-40 sm:h-44">
        <Art />
      </IllustrationContainer>
      <div className="flex flex-1 flex-col p-3 pt-4 md:p-4">
        <div className="flex items-center gap-3">
          <span className={cn("grid size-10 shrink-0 place-items-center rounded-xl", styles.icon)}>
            <category.icon className="size-5" aria-hidden="true" />
          </span>
          <h2 className="text-xl font-extrabold text-foreground">{text.name}</h2>
        </div>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{text.description}</p>
        <ul className="mt-3 flex flex-wrap gap-1.5" aria-label={t("tr.skillsAria")}>
          {text.skills.map((s) => (
            <li key={s}>
              <Badge variant="outline">{s}</Badge>
            </li>
          ))}
        </ul>

        <div className="mt-5 rounded-xl bg-background p-3">
          <p className="text-[11px] font-extrabold tracking-[0.14em] text-muted-foreground uppercase">
            {t("tr.levels")}
          </p>
          <ul className="mt-2 flex flex-wrap gap-1.5">
            {LEVEL_ORDER.map((level) => {
              const pct = best[level];
              return (
                <li
                  key={level}
                  className={cn(
                    "flex items-center gap-2 rounded-lg border bg-card px-2 py-1 text-xs font-bold text-muted-foreground",
                    level === next ? "border-primary text-foreground" : "border-border",
                  )}
                >
                  <span>{tt(`level.${level}`, level)}</span>
                  <Stars
                    count={starsFor(pct)}
                    label={t("tr.starsAria", { count: starsFor(pct), max: 3 })}
                  />
                </li>
              );
            })}
          </ul>
          <p className="mt-2 text-xs font-semibold text-muted-foreground">
            {t("tr.mastery", { stars: totalStars(best), max: MAX_STARS })}
          </p>
          <p className="mt-1 text-xs font-bold text-primary">
            {cleared ? t("tr.climb.best", { n: cleared }) : t("tr.climb.none")}
          </p>
        </div>

        <div className="mt-auto flex items-center justify-between gap-3 pt-5">
          <span className="text-xs font-semibold text-muted-foreground">{t("tr.saved")}</span>
          <Button variant="soft" onClick={() => onStart(category.id)}>
            {t("tr.train")} <ArrowRight aria-hidden="true" />
          </Button>
        </div>
      </div>
    </article>
  );
}

function TrainingPage() {
  const { t } = useI18n();
  const [active, setActive] = useState<TrainingCategoryId | null>(null);
  const [trail, setTrail] = useState<{ id: TrainingCategoryId; tier: number } | null>(null);
  const [daily, setDaily] = useState<{ id: TrainingCategoryId; tier: number } | null>(null);
  const user = useSessionUser();
  const { data: activity } = useQuery(activityQuery(user.id));
  return (
    <div className="space-y-10 md:space-y-12">
      <PageHeader
        eyebrow={t("tr.eyebrow")}
        title={t("tr.title")}
        icon={Target}
        accent="mint"
        description={t("tr.desc")}
      />

      <DailyWorkout onStart={(id, tier) => setDaily({ id, tier })} />

      <ReinforceCard sessions={activity?.sessions ?? []} onStart={setActive} />

      <WeeklyChallenges />
      <DivisionCard />

      <CustomGoalsCard />

      <RankingCard />

      <TrailsSection
        sessions={activity?.sessions ?? []}
        onPlay={(id, tier) => setTrail({ id, tier })}
      />

      <ol className="flex flex-wrap items-center gap-2 sm:gap-3" aria-label={t("tr.howAria")}>
        {howItWorks.map((step, i) => (
          <li key={step.label} className="flex items-center gap-2 sm:gap-3">
            <span className="flex items-center gap-2 rounded-xl border border-border bg-card px-3 py-2 text-sm font-bold text-foreground">
              <step.icon className="size-4 text-primary" aria-hidden="true" />
              {t(step.label)}
            </span>
            {i < howItWorks.length - 1 && (
              <ArrowRight
                className="hidden size-4 text-muted-foreground sm:block"
                aria-hidden="true"
              />
            )}
          </li>
        ))}
      </ol>

      <div className="grid gap-5 md:grid-cols-2">
        {trainingCategories.map((c) => (
          <TrainingCard
            key={c.id}
            category={c}
            best={activity ? bestByLevel(activity.sessions, c.id) : {}}
            cleared={activity ? highestTierCleared(activity.sessions, c.id) : 0}
            onStart={setActive}
          />
        ))}
      </div>
      <TrainingDialog categoryId={active} onClose={() => setActive(null)} />
      {trail ? (
        <TrainingDialog
          key={`trail-${trail.id}-${trail.tier}`}
          categoryId={trail.id}
          trail={{ tier: trail.tier }}
          onClose={() => setTrail(null)}
        />
      ) : null}
      {daily ? (
        <TrainingDialog
          key={`${daily.id}-${daily.tier}`}
          categoryId={daily.id}
          daily={{ tier: daily.tier }}
          onClose={() => setDaily(null)}
        />
      ) : null}
    </div>
  );
}
