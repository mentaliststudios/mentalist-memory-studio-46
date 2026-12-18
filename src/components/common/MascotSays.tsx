import { Mascot } from "@/components/common/Mascot";
import { useI18n } from "@/lib/i18n/preferences";
import { lineIndex, type MascotGroup, type MascotMood } from "@/lib/mascot";
import { cn } from "@/lib/utils";

/** Nox with a speech bubble. The line is picked from the group by the seed, so it stays stable. */
export function MascotSays({
  group,
  seed,
  mood = "happy",
  className,
}: {
  group: MascotGroup;
  seed: string;
  mood?: MascotMood;
  className?: string;
}) {
  const { t } = useI18n();
  const key = `mascot.${group}.${lineIndex(group, seed)}` as "mascot.daily.1";
  return (
    <div className={cn("flex items-center gap-3 animate-rise", className)}>
      <Mascot mood={mood} className="size-14" />
      <p className="rounded-2xl rounded-bl-sm border border-border bg-card px-4 py-2.5 text-sm font-semibold text-foreground">
        {t(key)}
      </p>
    </div>
  );
}
