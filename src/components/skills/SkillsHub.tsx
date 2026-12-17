import { Link } from "@tanstack/react-router";
import { ArrowRight, Eye, Lock, ShieldCheck, Sparkles } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { pathSkills, pathStages, type PathSkillId } from "@/config/mentalistPath";
import { useI18n } from "@/lib/i18n/preferences";

const GRID = [
  ["#e5384d", "#3b82f6", "#10b981"],
  ["#f59e0b", "#a855f7", "#e5384d"],
  ["#3b82f6", "#10b981", "#f59e0b"],
];

/** Small static picture of the exercise, only to give an idea of it. */
function Sample({ skill }: { skill: PathSkillId }) {
  if (skill === "observation") {
    return (
      <div aria-hidden="true" className="grid w-20 grid-cols-3 gap-1">
        {GRID.flat().map((color, i) => (
          <span key={i} className="aspect-square rounded-md" style={{ background: color }} />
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
      <section aria-labelledby="path-title" className="panel relative overflow-hidden p-6 md:p-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-16 -right-16 size-64 rounded-full bg-primary/20 blur-3xl animate-glow-pulse"
        />
        <div className="relative space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <span className="grid size-12 place-items-center rounded-2xl bg-primary text-primary-foreground shadow-glow">
              <Eye className="size-6" aria-hidden="true" />
            </span>
            <h2 id="path-title" className="text-2xl font-extrabold text-foreground md:text-3xl">
              {t("sk.path.title")}
            </h2>
            <Badge variant="outline">{t("sk.soon")}</Badge>
          </div>
          <p className="max-w-3xl text-base text-foreground">{t("sk.path.lead")}</p>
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
        </div>
      </section>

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
          <ul className="grid gap-5 lg:grid-cols-2">
            {pathSkills
              .filter((s) => s.stage === stage)
              .map(({ id, icon: Icon }) => (
                <li key={id} className="panel space-y-4 p-6">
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
