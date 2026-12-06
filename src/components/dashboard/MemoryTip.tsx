import { Lightbulb } from "lucide-react";

import { useI18n } from "@/lib/i18n/preferences";

export const MEMORY_TIPS = [
  "Make images vivid, odd and emotional. The stranger the picture, the stronger the memory.",
  "Test yourself instead of rereading. Pulling an answer out is what strengthens it.",
  "Review soon after learning, then at growing gaps. Spacing beats cramming.",
  "Walk your palace in the same order every time so the route becomes automatic.",
  "Add sound, smell and movement to your images. More senses, more hooks.",
  "Keep one idea per stop. Crowded stops blur together.",
  "Sleep helps memory settle. Practice before bed and review in the morning.",
];

/** Index of the day's tip; changes once a day, the same for everyone on the same date. */
export function tipIndexForDate(date: Date): number {
  const day = Math.floor(
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000,
  );
  return day % MEMORY_TIPS.length;
}

/** The day's tip in English (translations live in the dictionary as `dash.tip.<index>`). */
export function tipForDate(date: Date): string {
  return MEMORY_TIPS[tipIndexForDate(date)] ?? "";
}

export function MemoryTip() {
  const { t, tt } = useI18n();
  const index = tipIndexForDate(new Date());
  return (
    <section
      aria-labelledby="memory-tip"
      className="panel flex h-full flex-col justify-center bg-hero p-5 md:p-6"
    >
      <p className="flex items-center gap-2 text-xs font-extrabold tracking-[0.14em] text-sun-foreground uppercase">
        <Lightbulb className="size-4" aria-hidden="true" /> {t("dash.tipTitle")}
      </p>
      <h2 id="memory-tip" className="sr-only">
        {t("dash.tipTitle")}
      </h2>
      <p className="mt-3 text-base leading-relaxed font-semibold text-foreground">
        {tt(`dash.tip.${index}`, MEMORY_TIPS[index] ?? "")}
      </p>
    </section>
  );
}
