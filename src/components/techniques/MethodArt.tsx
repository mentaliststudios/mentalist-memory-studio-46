import { ArrowRight, Check, Plus } from "lucide-react";
import type { ReactNode } from "react";

import { IllustrationContainer } from "@/components/common/IllustrationContainer";
import type { Accent } from "@/lib/accents";
import { cn } from "@/lib/utils";

/** Small tile used by every illustration, so they look like one family. */
function Tile({
  children,
  strong,
  className,
}: {
  children: ReactNode;
  strong?: boolean;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "grid size-9 place-items-center rounded-xl font-display text-base font-extrabold shadow-soft sm:size-10",
        strong ? "bg-primary text-primary-foreground" : "bg-card text-foreground",
        className,
      )}
    >
      {children}
    </span>
  );
}

const dots = (
  <span className="flex items-center gap-1" aria-hidden="true">
    {[0, 1, 2].map((i) => (
      <span key={i} className="size-1 rounded-full bg-foreground/30" />
    ))}
  </span>
);

/** Letters and numbers only, so the same picture works in every language. */
const pictures: Record<string, () => ReactNode> = {
  "memory-palace": () => (
    <>
      <Tile>1</Tile>
      {dots}
      <Tile>2</Tile>
      {dots}
      <Tile>3</Tile>
      {dots}
      <Tile strong>★</Tile>
    </>
  ),
  "visual-association": () => (
    <>
      <Tile>A</Tile>
      <Plus className="size-4 text-foreground/50" aria-hidden="true" />
      <Tile>B</Tile>
      <ArrowRight className="size-4 text-foreground/50" aria-hidden="true" />
      <Tile strong>✦</Tile>
    </>
  ),
  "active-recall": () => (
    <>
      <Tile>?</Tile>
      <ArrowRight className="size-4 text-foreground/50" aria-hidden="true" />
      <Tile strong>
        <Check className="size-5" aria-hidden="true" />
      </Tile>
    </>
  ),
  mnemonics: () => (
    <>
      {["M", "V", "E", "M"].map((l, i) => (
        <Tile key={i} strong={i === 0}>
          {l}
        </Tile>
      ))}
    </>
  ),
  acronyms: () => (
    <>
      {["H", "E", "R", "O"].map((l) => (
        <Tile key={l} strong>
          {l}
        </Tile>
      ))}
    </>
  ),
  "first-letter": () => (
    <>
      {["R", "O", "Y", "G"].map((l) => (
        <span
          key={l}
          className="flex h-9 items-center rounded-xl bg-card px-2 font-display text-sm font-extrabold text-foreground shadow-soft sm:h-10"
        >
          <span className="text-primary">{l}</span>
          <span className="text-foreground/30">···</span>
        </span>
      ))}
    </>
  ),
  chunking: () => (
    <>
      {["24", "36", "12"].map((n) => (
        <span
          key={n}
          className="rounded-xl bg-card px-2.5 py-1.5 font-display text-base font-extrabold tracking-wider text-foreground shadow-soft"
        >
          {n}
        </span>
      ))}
    </>
  ),
  "number-systems": () => (
    <>
      <Tile>32</Tile>
      <ArrowRight className="size-4 text-foreground/50" aria-hidden="true" />
      <Tile strong>☾</Tile>
    </>
  ),
};

/** A small decorative picture for a method. It carries no information beyond the page text. */
export function MethodArt({
  id,
  accent,
  className,
}: {
  id: string;
  accent: Accent;
  className?: string;
}) {
  const picture = pictures[id];
  if (!picture) return null;
  return (
    <IllustrationContainer accent={accent} className={cn("h-24", className)}>
      <div
        aria-hidden="true"
        className="relative flex h-full items-center justify-center gap-2 p-3"
      >
        {picture()}
      </div>
    </IllustrationContainer>
  );
}
