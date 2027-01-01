import { CalendarDays, Crown, Swords, Gift, Trophy } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { useI18n } from "@/lib/i18n/preferences";

const PREVIEWS = [
  { id: "tournament", icon: Trophy },
  { id: "titles", icon: Crown },
  { id: "clubs", icon: Swords },
  { id: "chests", icon: Gift },
] as const;

/** Events are not open yet: this page only shows what is coming. Nothing here is clickable. */
export function EventsHub() {
  const { t } = useI18n();
  return (
    <div className="space-y-6">
      <section className="panel relative overflow-hidden p-6 md:p-8" aria-labelledby="events-soon">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-16 -right-16 size-64 rounded-full bg-primary/20 blur-3xl animate-glow-pulse"
        />
        <div className="relative flex flex-wrap items-center gap-3">
          <span className="grid size-12 place-items-center rounded-2xl bg-primary text-primary-foreground shadow-glow">
            <CalendarDays className="size-6" aria-hidden="true" />
          </span>
          <div>
            <h2 id="events-soon" className="text-xl font-extrabold text-foreground">
              {t("ev.soonTitle")}
            </h2>
            <p className="max-w-xl text-sm text-muted-foreground">{t("ev.soonText")}</p>
          </div>
          <Badge variant="secondary">{t("ev.soon")}</Badge>
        </div>
      </section>

      <ul className="grid gap-4 sm:grid-cols-2">
        {PREVIEWS.map(({ id, icon: Icon }) => (
          <li key={id} className="panel flex gap-4 p-5">
            <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-rose text-primary">
              <Icon className="size-5" aria-hidden="true" />
            </span>
            <div>
              <h3 className="text-base font-extrabold text-foreground">
                {t(`ev.${id}.title` as "ev.tournament.title")}
              </h3>
              <p className="text-sm text-muted-foreground">
                {t(`ev.${id}.text` as "ev.tournament.text")}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
