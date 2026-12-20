import { Link } from "@tanstack/react-router";
import { ArrowRight, Brain, Eye, Users } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { useI18n } from "@/lib/i18n/preferences";

/** Two big, hard-to-miss entries: the IQ test and the Mentalist skills. */
export function FeaturedChallenges() {
  const { t } = useI18n();
  return (
    <section aria-labelledby="featured-title" className="space-y-4">
      <h2 id="featured-title" className="text-xl font-extrabold text-foreground md:text-2xl">
        {t("dash.feat.title")}
      </h2>
      <div className="grid gap-4 md:grid-cols-3">
        <Link
          to="/iq-test"
          className="group relative overflow-hidden rounded-3xl border-2 border-primary/50 bg-hero p-6 shadow-glow transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5 active:scale-[0.99] md:p-8"
        >
          <div className="pointer-events-none absolute inset-0 bg-dots opacity-40" />
          <div className="relative">
            <span className="grid size-14 place-items-center rounded-2xl bg-primary text-primary-foreground">
              <Brain className="size-7" aria-hidden="true" />
            </span>
            <Badge variant="outline" className="mt-4 bg-card/70">
              {t("dash.feat.iq.badge")}
            </Badge>
            <h3 className="mt-2 text-2xl font-extrabold text-foreground md:text-3xl">
              {t("dash.feat.iq.title")}
            </h3>
            <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground md:text-base">
              {t("dash.feat.iq.text")}
            </p>
            <span className="mt-5 inline-flex items-center gap-2 font-extrabold text-primary">
              {t("dash.feat.iq.cta")}
              <ArrowRight
                className="size-4 transition-transform duration-200 group-hover:translate-x-1"
                aria-hidden="true"
              />
            </span>
          </div>
        </Link>

        <Link
          to="/skills"
          className="group relative overflow-hidden rounded-3xl border-2 border-primary/50 bg-hero p-6 shadow-glow transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5 active:scale-[0.99] md:p-8"
        >
          <span className="grid size-14 place-items-center rounded-2xl bg-rose text-primary">
            <Eye className="size-7" aria-hidden="true" />
          </span>
          <Badge variant="outline" className="mt-4">
            {t("dash.feat.skills.badge")}
          </Badge>
          <h3 className="mt-2 text-2xl font-extrabold text-foreground md:text-3xl">
            {t("dash.feat.skills.title")}
          </h3>
          <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground md:text-base">
            {t("dash.feat.skills.text")}
          </p>
          <span className="mt-5 inline-flex items-center gap-2 font-extrabold text-primary">
            {t("dash.feat.skills.cta")}
            <ArrowRight
              className="size-4 transition-transform duration-200 group-hover:translate-x-1"
              aria-hidden="true"
            />
          </span>
        </Link>

        <Link
          to="/friends"
          className="group relative overflow-hidden rounded-3xl border-2 border-primary/50 bg-hero p-6 shadow-glow transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5 active:scale-[0.99] md:p-8"
        >
          <span className="grid size-14 place-items-center rounded-2xl bg-primary text-primary-foreground">
            <Users className="size-7" aria-hidden="true" />
          </span>
          <Badge variant="outline" className="mt-4 bg-card/70">
            {t("dash.feat.friends.badge")}
          </Badge>
          <h3 className="mt-2 text-2xl font-extrabold text-foreground md:text-3xl">
            {t("dash.feat.friends.title")}
          </h3>
          <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground md:text-base">
            {t("dash.feat.friends.text")}
          </p>
          <span className="mt-5 inline-flex items-center gap-2 font-extrabold text-primary">
            {t("dash.feat.friends.cta")}
            <ArrowRight
              className="size-4 transition-transform duration-200 group-hover:translate-x-1"
              aria-hidden="true"
            />
          </span>
        </Link>
      </div>
    </section>
  );
}
