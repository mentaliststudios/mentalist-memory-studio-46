import { Link } from "@tanstack/react-router";
import { ArrowRight, Lock, ShieldCheck, Sparkles } from "lucide-react";

import { QuestHero } from "@/components/common/QuestHero";
import { WindingMap } from "@/components/common/WindingMap";
import { Badge } from "@/components/ui/badge";
import { pathSkills, pathStages, type PathSkillId } from "@/config/mentalistPath";
import { useI18n } from "@/lib/i18n/preferences";

const GRID = [
  ["bg-primary", "bg-mint", "bg-sun"],
  ["bg-blush", "bg-accent", "bg-primary"],
  ["bg-mint", "bg-sun", "bg-blush"],
];

/** Small static picture of the exercise, only to give an idea of it. */
function Sample({ skill }: { skill: PathSkillId }) {
  if (skill === "observation") {
    return (
      <div aria-hidden="true" className="grid w-20 grid-cols-3 gap-1">
        {GRID.flat().map((color, i) => (
          <span key={i} className={`aspect-square rounded-md ${color}`} />
        ))}
      </div>
    );
  }
  const text =
    skill === "calc"
      ? "47 + 38 = ?"
      : skill === "think"
        ? "2 · 4 · 8 · ?"
        : skill === "memory"
          ? "7 · 2 · 9 · 4"
          : null;
  return text ? (
    <p aria-hidden="true" className="text-2xl font-extrabold text-foreground">
      {text}
    </p>
  ) : null;
}

const PREPARE = [
  { to: "/memory-palace", key: "sk.prepare.palace" },
  { to: "/techniques", key: "sk.prepare.techniques" },
  { to: "/training", key: "sk.prepare.training" },
  { to: "/iq-test", key: "sk.prepare.iq" },
] as const;

/** The Mentalist Path: what the skills will be. Nothing here opens yet; the exercises arrive later. */
export function SkillsHub() {
  const { t } = useI18n();
  return (
    <div className="space-y-8">
      <QuestHero
        id="path-title"
        art="hero-palace"
        title={t("sk.path.title")}
        badge={t("sk.soon")}
        text={t("sk.path.lead")}
      >
        <ul className="space-y-2 text-sm text-muted-foreground">
          <li className="flex items-start gap-2">
            <Sparkles className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
            {t("sk.path.honest")}
          </li>
          <li className="flex items-start gap-2">
            <ShieldCheck className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
            {t("sk.path.ethics")}
          </li>
        </ul>
      </QuestHero>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]">
        <aside className="hidden lg:block">
          <div className="panel sticky top-6 p-4">
            <WindingMap
              ariaLabel={t("sk.map.aria")}
              lockedLabel={t("sk.soon")}
              nodes={pathSkills.map(({ id, icon }) => ({
                id,
                icon,
                locked: true,
                href: `#skill-${id}`,
                label: t(`sk.${id}.title` as "sk.calc.title"),
              }))}
            />
          </div>
        </aside>
        <div className="space-y-8">
          {pathStages.map((stage, index) => (
            <section key={stage} aria-labelledby={`stage-${stage}`} className="space-y-4">
              <h2
                id={`stage-${stage}`}
                className="flex items-center gap-3 text-xl font-extrabold text-foreground"
              >
                <span className="grid size-8 place-items-center rounded-full bg-primary/15 text-sm text-primary">
                  {index + 1}
                </span>
                {t(`sk.stage.${stage}` as "sk.stage.mind")}
              </h2>
              <ul className="grid gap-5">
                {pathSkills
                  .filter((s) => s.stage === stage)
                  .map(({ id, icon: Icon }) => (
                    <li key={id} id={`skill-${id}`} className="panel scroll-mt-6 space-y-4 p-6">
                      <div className="flex items-start gap-3">
                        <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-rose text-primary">
                          <Icon className="size-5" aria-hidden="true" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-lg font-extrabold text-foreground">
                              {t(`sk.${id}.title` as "sk.calc.title")}
                            </h3>
                            <Badge variant="outline" className="gap-1">
                              <Lock className="size-3" aria-hidden="true" />
                              {t("sk.soon")}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground">
                            {t(`sk.${id}.desc` as "sk.calc.desc")}
                          </p>
                        </div>
                      </div>
                      <div>
                        <p className="mb-1.5 text-xs font-bold tracking-wide text-primary uppercase">
                          {t("sk.learn")}
                        </p>
                        <ul className="list-disc space-y-1 pl-5 text-sm text-foreground">
                          {(["l1", "l2", "l3"] as const).map((n) => (
                            <li key={n}>{t(`sk.${id}.${n}` as "sk.calc.l1")}</li>
                          ))}
                        </ul>
                      </div>
                      <div className="flex items-center gap-4 rounded-xl bg-surface-2 p-4">
                        <Sample skill={id} />
                        <p className="text-[13px] text-muted-foreground">
                          <span className="font-bold text-foreground">{t("sk.real")}: </span>
                          {t(`sk.${id}.real` as "sk.calc.real")}
                        </p>
                      </div>
                    </li>
                  ))}
              </ul>
            </section>
          ))}
        </div>
      </div>

      <section aria-labelledby="prepare-title" className="panel space-y-3 p-6">
        <div>
          <h2 id="prepare-title" className="text-lg font-extrabold text-foreground">
            {t("sk.prepare.title")}
          </h2>
          <p className="text-sm text-muted-foreground">{t("sk.prepare.text")}</p>
        </div>
        <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {PREPARE.map((item) => (
            <li key={item.to}>
              <Link
                to={item.to}
                className="flex items-center justify-between gap-2 rounded-xl bg-surface-2 px-4 py-3 text-sm font-bold text-foreground transition-colors hover:bg-rose"
              >
                {t(item.key)}
                <ArrowRight className="size-4 text-primary" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
