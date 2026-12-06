import { Link } from "@tanstack/react-router";

import { SectionHeader } from "@/components/common/SectionHeader";
import { Badge } from "@/components/ui/badge";
import { lessons } from "@/config/lessons";
import { techniques } from "@/config/techniques";
import { accentStyles } from "@/lib/accents";
import { techniqueText } from "@/lib/i18n/content";
import { useI18n } from "@/lib/i18n/preferences";
import { cn } from "@/lib/utils";

/** Swipeable row of the memory methods, with a clear "lesson ready" or "soon" state. */
export function MethodsStrip() {
  const { t: tr, tt } = useI18n();
  return (
    <section aria-labelledby="methods-strip">
      <SectionHeader
        id="methods-strip"
        title={tr("dash.methods")}
        description={tr("dash.methodsText")}
      />
      <ul className="-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 [scrollbar-width:none] sm:mx-0 sm:px-0 [&::-webkit-scrollbar]:hidden">
        {techniques.map((t) => {
          const ready = Boolean(lessons[t.id]);
          const Icon = t.icon;
          return (
            <li key={t.id} className="w-44 shrink-0 snap-start">
              <Link
                to="/techniques"
                className="panel group flex h-full flex-col gap-3 p-4 transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-lift active:scale-[0.98]"
              >
                <span
                  className={cn(
                    "grid size-11 place-items-center rounded-xl",
                    accentStyles[t.accent].icon,
                  )}
                >
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <span className="font-display text-sm font-extrabold text-foreground">
                  {techniqueText(tt, t).name}
                </span>
                <Badge variant={ready ? "default" : "outline"} className="mt-auto self-start">
                  {ready ? tr("dash.lessonReady") : tr("dash.soon")}
                </Badge>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
