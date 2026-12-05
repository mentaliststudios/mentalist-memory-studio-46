export const LOCALES = ["en", "es", "pt"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "en";

/** Each language is always shown in its own name so people can find theirs. */
export const LOCALE_NAMES: Record<Locale, string> = {
  en: "English",
  es: "Español",
  pt: "Português",
};

/** "pt-BR", "es_MX" or "pt" -> supported locale, otherwise null. */
export function parseLocale(value: unknown): Locale | null {
  if (typeof value !== "string") return null;
  const base = value.trim().toLowerCase().split(/[-_]/)[0];
  return (LOCALES as readonly string[]).includes(base) ? (base as Locale) : null;
}

/** First supported language in the browser's preference order. */
export function matchBrowserLocale(languages: readonly string[]): Locale | null {
  for (const tag of languages) {
    const match = parseLocale(tag);
    if (match) return match;
  }
  return null;
}

/** Region of the first language tag that carries one ("pt-BR" -> "BR"). A hint, not a location. */
export function regionFromLanguageTags(languages: readonly string[]): string | null {
  for (const tag of languages) {
    const match = /^[a-z]{2,3}[-_]([A-Za-z]{2})(?:[-_]|$)/.exec(tag.trim());
    if (match) return match[1].toUpperCase();
  }
  return null;
}
