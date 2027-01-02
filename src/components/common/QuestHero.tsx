import type { ReactNode } from "react";

import { ArtImage } from "@/components/common/ArtImage";
import { Badge } from "@/components/ui/badge";
import type { ArtName } from "@/lib/art";

interface QuestHeroProps {
  id: string;
  art: ArtName;
  eyebrow?: string;
  title: string;
  text: ReactNode;
  badge?: string;
  /** Extra lines under the text (for example a short note). */
  children?: ReactNode;
}

/**
 * A big, friendly opening card: a picture on one side, the title and a short text on the other,
 * on a soft red glow. It is decoration plus words; nothing in it needs the picture.
 */
export function QuestHero({ id, art, eyebrow, title, text, badge, children }: QuestHeroProps) {
  return (
    <section
      aria-labelledby={id}
      className="bg-hero relative overflow-hidden rounded-3xl border border-primary/25 p-6 shadow-lift md:p-8"
    >
      <div
        aria-hidden="true"
        className="animate-glow-pulse pointer-events-none absolute -top-20 -right-16 size-72 rounded-full bg-primary/20 blur-3xl"
      />
      <ArtImage
        name="fx-sparkles"
        fallback={null}
        className="animate-twinkle pointer-events-none absolute top-2 right-2 hidden w-44 opacity-50 md:block"
      />
      <div className="relative grid items-center gap-6 md:grid-cols-[minmax(0,1fr)_auto]">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-3">
            {eyebrow ? (
              <p className="text-xs font-extrabold tracking-[0.14em] text-primary uppercase">
                {eyebrow}
              </p>
            ) : null}
            {badge ? <Badge variant="outline">{badge}</Badge> : null}
          </div>
          <h2 id={id} className="text-2xl font-extrabold text-foreground md:text-3xl">
            {title}
          </h2>
          <div className="max-w-2xl text-base leading-relaxed text-foreground">{text}</div>
          {children}
        </div>
        <ArtImage
          name={art}
          fallback={null}
          className="animate-float mx-auto w-36 object-contain drop-shadow-[0_12px_28px_rgba(229,56,77,0.35)] md:w-52"
        />
      </div>
    </section>
  );
}
