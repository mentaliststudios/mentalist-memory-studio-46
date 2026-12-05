import { Globe } from "lucide-react";
import { useId } from "react";

import { LOCALES, LOCALE_NAMES, parseLocale } from "@/lib/i18n/locales";
import { setPreferences, useI18n } from "@/lib/i18n/preferences";
import { cn } from "@/lib/utils";

/** Compact language switcher for screens without settings (sign-in and sign-up). */
export function LanguageSelect({ className }: { className?: string }) {
  const { locale, t } = useI18n();
  const id = useId();
  return (
    <div className={cn("relative inline-flex items-center", className)}>
      <Globe
        className="pointer-events-none absolute left-3 size-4 text-muted-foreground"
        aria-hidden="true"
      />
      <label htmlFor={id} className="sr-only">
        {t("auth.language")}
      </label>
      <select
        id={id}
        value={locale}
        onChange={(event) => {
          const next = parseLocale(event.target.value);
          if (next) setPreferences({ locale: next });
        }}
        className="h-10 rounded-xl border-2 border-border bg-card pl-9 pr-3 text-sm font-bold text-foreground transition-colors hover:border-border-strong focus-visible:border-primary focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/15"
      >
        {LOCALES.map((code) => (
          <option key={code} value={code}>
            {LOCALE_NAMES[code]}
          </option>
        ))}
      </select>
    </div>
  );
}
