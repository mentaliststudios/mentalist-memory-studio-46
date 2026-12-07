import { BrandGlyph } from "@/components/navigation/BrandMark";
import { useI18n } from "@/lib/i18n/preferences";

/** Shown while the stored session is checked, so protected pages never flash for signed-out visitors. */
export function AuthPending() {
  const { t } = useI18n();
  return (
    <div
      className="grid min-h-dvh place-items-center bg-background"
      role="status"
      aria-live="polite"
    >
      <div className="flex flex-col items-center gap-4">
        <BrandGlyph className="size-14 animate-pulse" />
        <p className="text-sm font-semibold text-muted-foreground">{t("sys.opening")}</p>
      </div>
    </div>
  );
}
