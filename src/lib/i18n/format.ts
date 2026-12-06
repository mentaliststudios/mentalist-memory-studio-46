import type { Currency } from "./region";
import type { Locale } from "./locales";

/** BCP 47 tag used for number formatting: language plus country when the browser knows it. */
export function formattingLocale(locale: Locale, country: string | null): string {
  if (country) {
    const tag = `${locale}-${country}`;
    try {
      if (Intl.NumberFormat.supportedLocalesOf([tag]).length > 0) return tag;
    } catch {
      // fall through to the plain language
    }
  }
  return locale;
}

/** Formats an amount with Intl.NumberFormat. No conversion: the amount is already in `currency`. */
export function formatMoney(
  amount: number,
  currency: Currency,
  locale: Locale,
  country: string | null = null,
): string {
  return new Intl.NumberFormat(formattingLocale(locale, country), {
    style: "currency",
    currency,
  }).format(amount);
}

/** Symbol of a currency as the active language/country writes it ("US$", "R$", "€"). */
export function currencySymbol(currency: Currency, locale: Locale, country: string | null): string {
  const part = new Intl.NumberFormat(formattingLocale(locale, country), {
    style: "currency",
    currency,
  })
    .formatToParts(0)
    .find((p) => p.type === "currency");
  return part?.value ?? currency;
}

/** Short weekday names, Monday first, in the active language ("Mon" / "lun" / "seg"). */
export function weekdayLabels(locale: Locale): string[] {
  const fmt = new Intl.DateTimeFormat(locale, { weekday: "short", timeZone: "UTC" });
  // 2024-01-01 was a Monday.
  return Array.from({ length: 7 }, (_, i) => fmt.format(new Date(Date.UTC(2024, 0, 1 + i))));
}
