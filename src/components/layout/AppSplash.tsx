import { useEffect, useState } from "react";

import { BrandGlyph } from "@/components/navigation/BrandMark";
import { useI18n } from "@/lib/i18n/preferences";
import { cn } from "@/lib/utils";

const MIN_VISIBLE_MS = 700;
const FADE_MS = 350;

/**
 * Branded loading screen for the first load of the site (logo + three dots).
 * It is part of the server HTML, so it shows before the app is ready, then fades out.
 * Later page changes inside the app use the normal page transition instead.
 */
export function AppSplash() {
  const { t } = useI18n();
  const [phase, setPhase] = useState<"show" | "hide" | "gone">("show");

  useEffect(() => {
    const hide = window.setTimeout(() => setPhase("hide"), MIN_VISIBLE_MS);
    const remove = window.setTimeout(() => setPhase("gone"), MIN_VISIBLE_MS + FADE_MS);
    return () => {
      window.clearTimeout(hide);
      window.clearTimeout(remove);
    };
  }, []);

  if (phase === "gone") return null;

  return (
    <div
      role="status"
      aria-label={t("sys.loadingBrand")}
      className={cn(
        "fixed inset-0 z-[100] grid place-items-center bg-background transition-opacity duration-300 ease-out",
        phase === "hide" && "pointer-events-none opacity-0",
      )}
    >
      <div className="flex flex-col items-center gap-6">
        <BrandGlyph className="size-20 animate-pulse" />
        <div className="flex gap-2" aria-hidden="true">
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className="animate-dot size-2 rounded-full bg-primary"
              style={{ animationDelay: `${i * 160}ms` }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
