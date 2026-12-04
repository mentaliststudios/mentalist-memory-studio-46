import { Lightbulb } from "lucide-react";

export const MEMORY_TIPS = [
  "Make images vivid, odd and emotional. The stranger the picture, the stronger the memory.",
  "Test yourself instead of rereading. Pulling an answer out is what strengthens it.",
  "Review soon after learning, then at growing gaps. Spacing beats cramming.",
  "Walk your palace in the same order every time so the route becomes automatic.",
  "Add sound, smell and movement to your images. More senses, more hooks.",
  "Keep one idea per stop. Crowded stops blur together.",
  "Sleep helps memory settle. Practice before bed and review in the morning.",
];

/** The tip changes once a day, the same for everyone on the same date. */
export function tipForDate(date: Date): string {
  const day = Math.floor(
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000,
  );
  return MEMORY_TIPS[day % MEMORY_TIPS.length] ?? "";
}

export function MemoryTip() {
  return (
    <section
      aria-labelledby="memory-tip"
      className="panel flex h-full flex-col justify-center bg-hero p-5 md:p-6"
    >
      <p className="flex items-center gap-2 text-xs font-extrabold tracking-[0.14em] text-sun-foreground uppercase">
        <Lightbulb className="size-4" aria-hidden="true" /> Tip of the day
      </p>
      <h2 id="memory-tip" className="sr-only">
        Tip of the day
      </h2>
      <p className="mt-3 text-base leading-relaxed font-semibold text-foreground">
        {tipForDate(new Date())}
      </p>
    </section>
  );
}
