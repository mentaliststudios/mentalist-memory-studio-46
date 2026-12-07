import { Link } from "@tanstack/react-router";

import logoMark from "@/assets/logo-mark.webp";
import { useI18n } from "@/lib/i18n/preferences";
import { cn } from "@/lib/utils";

/** The Mentalist "M" mark. It glows softly in the dark theme. */
export function BrandGlyph({ className }: { className?: string }) {
  return (
    <img
      src={logoMark}
      alt=""
      width={40}
      height={40}
      decoding="async"
      aria-hidden="true"
      className={cn(
        "size-10 shrink-0 object-contain dark:drop-shadow-[0_0_10px_rgba(255,30,50,0.55)]",
        className,
      )}
    />
  );
}

export function BrandMark({ compactOnTablet = false }: { compactOnTablet?: boolean }) {
  const { t } = useI18n();
  return (
    <Link
      to="/dashboard"
      className="flex items-center gap-2.5 rounded-xl focus-visible:outline-offset-4"
      aria-label={t("sys.brandAria")}
    >
      <BrandGlyph />
      <span
        className={cn(
          "font-display text-xl font-extrabold tracking-tight text-foreground",
          compactOnTablet && "md:hidden lg:inline",
        )}
      >
        Mentalist
      </span>
    </Link>
  );
}
