import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { ArrowRight, Castle } from "lucide-react";

import { Button } from "@/components/ui/button";
import { palacesQuery } from "@/lib/data/palaces";
import { formatShortDate } from "@/lib/data/stats";
import { useI18n } from "@/lib/i18n/preferences";

/** Jump back into the palace worked on most recently. Hidden until there is one. */
export function ContinuePalace({ userId, timeZone }: { userId: string; timeZone: string }) {
  const { t, tp } = useI18n();
  const { data } = useQuery(palacesQuery(userId));
  const palace = data?.reduce((latest, p) => (p.updatedAt > latest.updatedAt ? p : latest));
  if (!palace) return null;

  return (
    <section
      aria-labelledby="continue-palace"
      className="panel relative flex h-full flex-col overflow-hidden p-5 md:p-6"
    >
      <p className="text-xs font-extrabold tracking-[0.14em] text-primary uppercase">
        {t("dash.continue")}
      </p>
      <div className="mt-3 flex items-center gap-3">
        <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-accent text-accent-foreground">
          <Castle className="size-6" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h2 id="continue-palace" className="truncate text-xl font-extrabold text-foreground">
            {palace.name}
          </h2>
          <p className="text-sm text-muted-foreground">
            {tp("unit.room", palace.roomCount)} ·{" "}
            {t("dash.edited", { date: formatShortDate(palace.updatedAt, timeZone) })}
          </p>
        </div>
      </div>
      <Button asChild className="mt-5 self-start">
        <Link to="/memory-palace/$palaceId" params={{ palaceId: palace.id }}>
          {t("dash.openPalace")} <ArrowRight aria-hidden="true" />
        </Link>
      </Button>
    </section>
  );
}
