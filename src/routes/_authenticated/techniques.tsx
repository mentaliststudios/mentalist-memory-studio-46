import { useQuery } from "@tanstack/react-query";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, type ReactNode } from "react";
import { BookOpen, Lightbulb } from "lucide-react";

import { IllustrationContainer } from "@/components/common/IllustrationContainer";
import { LessonDialog } from "@/components/lessons/LessonDialog";
import { PageHeader } from "@/components/common/PageHeader";
import { SectionHeader } from "@/components/common/SectionHeader";
import { PalaceHero } from "@/components/art/PalaceHero";
import { MethodsPanel } from "@/components/techniques/MethodsPanel";
import { MethodCard } from "@/components/techniques/MethodCard";
import { lessons } from "@/config/lessons";
import { practices } from "@/config/practices";
import { techniques, type TechniqueGroup } from "@/config/techniques";
import { useSessionUser } from "@/lib/auth/use-session-user";
import { methodSummaryQuery } from "@/lib/data/methodItems";
import { useI18n } from "@/lib/i18n/preferences";
import { isIntroSkipped, setIntroSkipped } from "@/lib/lessons/intro";

export const Route = createFileRoute("/_authenticated/techniques")({
  head: () => ({
    meta: [
      { title: "Memory Techniques — Mentalist" },
      {
        name: "description",
        content:
          "Learn Memory Palace, visual association, mnemonics, acronyms, chunking, number systems and active recall.",
      },
      { property: "og:title", content: "Memory Techniques — Mentalist" },
      {
        property: "og:description",
        content: "A friendly library of proven memorization techniques.",
      },
    ],
  }),
  component: TechniquesPage,
});

function byGroup(group: TechniqueGroup) {
  return techniques.filter((t) => t.group === group);
}

function TechniquesPage() {
  const { t: tr } = useI18n();
  const navigate = useNavigate();
  const user = useSessionUser();
  const { data: summary = {} } = useQuery(methodSummaryQuery(user.id));
  // "tutorial": just watch it. "intro": the tutorial that opens first when starting a method.
  const [lesson, setLesson] = useState<{ id: string; intro: boolean } | null>(null);

  const launch = (id: string) => {
    const practice = practices[id];
    if (!practice) return;
    if (practice.kind === "route") void navigate({ to: practice.to });
    else void navigate({ to: "/techniques/$methodId", params: { methodId: id } });
  };

  const start = (id: string) => {
    if (id in lessons && !isIntroSkipped(id)) setLesson({ id, intro: true });
    else launch(id);
  };

  const card = (
    t: (typeof techniques)[number],
    extra?: { visual?: ReactNode; badge?: string; className?: string },
  ) => (
    <MethodCard
      key={t.id}
      technique={t}
      hasLesson={t.id in lessons}
      hasPractice={t.id in practices}
      summary={summary[t.id]}
      onTutorial={() => setLesson({ id: t.id, intro: false })}
      onStart={() => start(t.id)}
      {...extra}
    />
  );

  const [featured, ...otherFoundations] = byGroup("foundations");

  return (
    <div className="space-y-10 md:space-y-12">
      <PageHeader
        eyebrow={tr("lib.eyebrow")}
        title={tr("lib.title")}
        icon={Lightbulb}
        accent="sun"
        description={tr("lib.desc")}
      />

      <MethodsPanel onOpen={start} />

      <section aria-labelledby="foundations">
        <SectionHeader
          id="foundations"
          title={tr("lib.foundations")}
          description={tr("lib.foundationsText")}
        />
        <div className="stagger grid gap-4 lg:grid-cols-5">
          {featured &&
            card(featured, {
              badge: tr("lib.mostPowerful"),
              className: "lg:col-span-3 lg:row-span-2",
              visual: (
                <IllustrationContainer className="min-h-48">
                  <div className="grid h-full place-items-center p-4">
                    <PalaceHero className="h-44" />
                  </div>
                </IllustrationContainer>
              ),
            })}
          {otherFoundations.map((t) => card(t, { className: "lg:col-span-2" }))}
        </div>
      </section>

      <section aria-labelledby="word-tricks">
        <SectionHeader id="word-tricks" title={tr("lib.words")} description={tr("lib.wordsText")} />
        <div className="stagger grid gap-4 md:grid-cols-3">
          {byGroup("words").map((t) => card(t))}
        </div>
      </section>

      <section aria-labelledby="numbers">
        <SectionHeader id="numbers" title={tr("lib.numbers")} description={tr("lib.numbersText")} />
        <div className="stagger grid gap-4 lg:grid-cols-2">
          {byGroup("numbers").map((t) => card(t))}
        </div>
      </section>

      <aside className="flex flex-col items-start gap-3 rounded-3xl bg-surface-2 p-5 sm:flex-row sm:items-center md:p-6">
        <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-card text-primary">
          <BookOpen className="size-5" aria-hidden="true" />
        </span>
        <p className="text-sm leading-relaxed text-muted-foreground">
          <span className="font-bold text-foreground">{tr("lib.tipLabel")}</span>{" "}
          {tr("lib.tipText")}
        </p>
      </aside>

      <LessonDialog
        techniqueId={lesson?.id ?? null}
        onClose={() => setLesson(null)}
        {...(lesson?.intro
          ? {
              onContinue: (dontShowAgain: boolean) => {
                const id = lesson.id;
                setIntroSkipped(id, dontShowAgain);
                setLesson(null);
                launch(id);
              },
            }
          : {})}
      />
    </div>
  );
}
