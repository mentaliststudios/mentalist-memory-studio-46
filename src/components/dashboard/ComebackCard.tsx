import { Link } from "@tanstack/react-router";
import { HeartHandshake } from "lucide-react";

import { ArtImage } from "@/components/common/ArtImage";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n/preferences";

/** Shown after a few days away: kind words and one small thing to do, never a scolding. */
export function ComebackCard({ days }: { days: number }) {
  const { t } = useI18n();
  return (
    <section
      aria-labelledby="comeback-title"
      className="panel flex flex-wrap items-center justify-between gap-3 border-2 border-primary p-4 md:p-5"
    >
      <div className="flex items-start gap-3">
        <ArtImage
          name="nox-wave"
          className="size-14 shrink-0 object-contain"
          fallback={
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-rose text-primary">
              <HeartHandshake className="size-5" aria-hidden="true" />
            </span>
          }
        />
        <div>
          <h2 id="comeback-title" className="text-lg font-extrabold text-foreground">
            {t("cb.title")}
          </h2>
          <p className="text-sm text-muted-foreground">{t("cb.desc", { n: days })}</p>
        </div>
      </div>
      <Button asChild size="sm">
        <Link to="/training">{t("cb.go")}</Link>
      </Button>
    </section>
  );
}
