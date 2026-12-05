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
