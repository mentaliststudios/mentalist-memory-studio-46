import { Star } from "lucide-react";

import { cn } from "@/lib/utils";

/** Three stars, filled up to `count`. The text label carries the meaning for screen readers. */
export function Stars({ count, label }: { count: number; label: string }) {
  return (
    <span role="img" aria-label={label} className="flex items-center gap-0.5">
      {[0, 1, 2].map((i) => (
        <Star
          key={i}
          aria-hidden="true"
          className={cn(
            "size-3.5",
            i < count ? "fill-sun-foreground text-sun-foreground" : "text-muted-foreground/40",
          )}
        />
      ))}
    </span>
  );
}
