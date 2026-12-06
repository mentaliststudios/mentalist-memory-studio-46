export const LOCALES = ["en", "es", "pt"];
export const DEFAULT_LOCALE = "en";
/** Each language is always shown in its own name so people can find theirs. */
export const LOCALE_NAMES = {
    en: "English",
    es: "Español",
    pt: "Português",
};
/** "pt-BR", "es_MX" or "pt" -> supported locale, otherwise null. */
export function parseLocale(value) {
    if (typeof value !== "string")
        return null;
    const base = value.trim().toLowerCase().split(/[-_]/)[0];
    return LOCALES.includes(base) ? base : null;
}
/** First supported language in the browser's preference order. */
export function matchBrowserLocale(languages) {
    for (const tag of languages) {
        const match = parseLocale(tag);
        if (match)
            return match;
    }
    return null;
}
/** Region of the first language tag that carries one ("pt-BR" -> "BR"). A hint, not a location. */
export function regionFromLanguageTags(languages) {
    for (const tag of languages) {
        const match = /^[a-z]{2,3}[-_]([A-Za-z]{2})(?:[-_]|$)/.exec(tag.trim());
        if (match)
            return match[1].toUpperCase();
    }
    return null;
}
