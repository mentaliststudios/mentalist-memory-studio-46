import type { Locale } from "./locales";

/** ISO 4217 currencies the interface can display. Add one here and in pricing.ts to extend. */
export const CURRENCIES = ["USD", "GBP", "EUR", "BRL"] as const;
export type Currency = (typeof CURRENCIES)[number];
export const DEFAULT_CURRENCY: Currency = "USD";

export function parseCurrency(value: unknown): Currency | null {
  return typeof value === "string" && (CURRENCIES as readonly string[]).includes(value)
    ? (value as Currency)
    : null;
}

/** Euro-area members (ISO 3166-1 alpha-2). */
export const EURO_COUNTRIES = [
  "AT",
  "BE",
  "BG",
  "HR",
  "CY",
  "EE",
  "FI",
  "FR",
  "DE",
  "GR",
  "IE",
  "IT",
  "LV",
  "LT",
  "LU",
  "MT",
  "NL",
  "PT",
  "SK",
  "SI",
  "ES",
] as const;

/** Countries offered in the selector (any valid code still works if stored). */
export const COUNTRIES = [
  ...["US", "GB", "CA", "AU", "NZ", "BR", "MX", "AR", "CL", "CO", "PE", "UY", "PY", "BO", "EC"],
  ...["VE", "CR", "PA", "DO", "GT", "HN", "SV", "NI", "PR", "CH", "SE", "NO", "DK", "PL", "CZ"],
  ...["HU", "RO", "JP", "KR", "IN", "SG", "ZA", "AE", "IL", "TR", "AO", "MZ"],
  ...EURO_COUNTRIES,
] as const;

export function parseCountry(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const code = value.trim().toUpperCase();
  return /^[A-Z]{2}$/.test(code) ? code : null;
}

/** Display currency suggested for a country. Not a statement about what will be charged. */
export function currencyForCountry(country: string | null): Currency {
  if (country === "BR") return "BRL";
  if (country === "GB") return "GBP";
  if (country && (EURO_COUNTRIES as readonly string[]).includes(country)) return "EUR";
  return DEFAULT_CURRENCY;
}

const PT_COUNTRIES = ["BR", "PT", "AO", "MZ"];
const ES_COUNTRIES = [
  "ES",
  "MX",
  "AR",
  "CL",
  "CO",
  "PE",
  "UY",
  "PY",
  "BO",
  "EC",
  "VE",
  "CR",
  "PA",
  "DO",
  "GT",
  "HN",
  "SV",
  "NI",
  "CU",
  "PR",
];

/** Language suggested by a country, used only when the browser gives no supported language. */
export function localeForCountry(country: string | null): Locale | null {
  if (!country) return null;
  if (PT_COUNTRIES.includes(country)) return "pt";
  if (ES_COUNTRIES.includes(country)) return "es";
  return null;
}

/** Localised country name, falling back to the code. */
export function countryName(code: string, locale: Locale): string {
  try {
    return new Intl.DisplayNames([locale], { type: "region" }).of(code) ?? code;
  } catch {
    return code;
  }
}
