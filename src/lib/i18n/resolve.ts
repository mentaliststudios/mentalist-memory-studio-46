import { DEFAULT_LOCALE, matchBrowserLocale, regionFromLanguageTags, type Locale } from "./locales";
import { currencyForCountry, DEFAULT_CURRENCY, localeForCountry, type Currency } from "./region";

/** What the person (or their saved profile) explicitly chose. null = never chose. */
export interface ExplicitPreferences {
  locale: Locale | null;
  country: string | null;
  currency: Currency | null;
}

export interface Preferences {
  locale: Locale;
  country: string | null;
  currency: Currency;
}

export const NO_PREFERENCES: ExplicitPreferences = { locale: null, country: null, currency: null };

/**
 * Priority: saved choice (device or profile, already merged into `explicit`) >
 * browser language > language of the country > English.
 * Language, country and currency are resolved independently of each other.
 */
export function resolvePreferences(
  explicit: ExplicitPreferences,
  browserLanguages: readonly string[],
  detectedCountry: string | null = null,
): Preferences {
  const country = explicit.country ?? detectedCountry ?? regionFromLanguageTags(browserLanguages);
  const locale =
    explicit.locale ??
    matchBrowserLocale(browserLanguages) ??
    localeForCountry(country) ??
    DEFAULT_LOCALE;
  const currency = explicit.currency ?? (country ? currencyForCountry(country) : DEFAULT_CURRENCY);
  return { locale, country, currency };
}
