import { ArtImage } from "@/components/common/ArtImage";
import { Zap } from "lucide-react";

import { useI18n } from "@/lib/i18n/preferences";

export interface XpBreakdown {
  lifetime: number;
  week: number;
  sessions: number;
  reviews: number;
  palaces: number;
  achievements: number;
  bonus: number;
}

/** Lifetime XP (never resets) next to this week's XP (resets with the leagues), and where it came from. */
export function XpCard({ xp }: { xp: XpBreakdown }) {
  const { t } = useI18n();
  const rows = [
    ["xp.sessions", xp.sessions],
    ["xp.reviews", xp.reviews],
    ["xp.palaces", xp.palaces],
    ["xp.achievements", xp.achievements],
    ["xp.bonus", xp.bonus],
  ] as const;
  return (
    <section aria-labelledby="xp-title" className="panel space-y-4 p-5 md:p-6">
      <div className="flex items-center gap-3">
        <ArtImage
          name="icon-xp"
          className="size-12 shrink-0 object-contain"
          fallback={
            <span className="grid size-10 place-items-center rounded-xl bg-rose text-primary">
              <Zap className="size-5" aria-hidden="true" />
            </span>
          }
        />
        <h2 id="xp-title" className="text-xl font-extrabold text-foreground">
          {t("xp.title")}
        </h2>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-xl bg-surface-2 p-3">
          <p className="text-2xl font-extrabold tabular-nums text-foreground">{xp.lifetime}</p>
          <p className="text-xs font-semibold text-muted-foreground">{t("xp.lifetime")}</p>
        </div>
        <div className="rounded-xl bg-surface-2 p-3">
          <p className="text-2xl font-extrabold tabular-nums text-primary">{xp.week}</p>
          <p className="text-xs font-semibold text-muted-foreground">{t("xp.week")}</p>
        </div>
      </div>
      <ul className="space-y-1 text-sm">
        {rows.map(([key, value]) => (
          <li key={key} className="flex justify-between text-foreground">
            <span className="text-muted-foreground">{t(key)}</span>
            <span className="font-bold tabular-nums">{value}</span>
          </li>
        ))}
      </ul>
      <p className="text-xs text-muted-foreground">{t("xp.weekNote")}</p>
    </section>
  );
}
