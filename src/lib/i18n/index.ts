import { en, type MessageKey, type Messages } from "./messages/en";
import { es } from "./messages/es";
import { pt } from "./messages/pt";
import { contentES } from "./messages/content.es";
import { contentPT } from "./messages/content.pt";
import type { Locale } from "./locales";

export type { MessageKey };

/** Add a language: create messages/<code>.ts, register it here and in locales.ts. */
export const MESSAGES: Record<Locale, Messages> = { en, es, pt };

/** Looks a key up in `locale`, falling back to English so a gap never shows a raw key. */
export function translate(
  locale: Locale,
  key: MessageKey,
  params?: Record<string, string | number>,
): string {
  const template = MESSAGES[locale][key] ?? en[key] ?? key;
  if (!params) return template;
  return template.replace(/\{(\w+)\}/g, (whole, name: string) =>
    name in params ? String(params[name]) : whole,
  );
}

/** App content translations (English is the config itself, so it has no entries). */
export const CONTENT: Record<Locale, Record<string, string>> = {
  en: {},
  es: contentES,
  pt: contentPT,
};

/** Looks up a key that is not statically known (dynamic content); returns `fallback` when missing. */
export function translateLoose(
  locale: Locale,
  key: string,
  fallback: string,
  params?: Record<string, string | number>,
): string {
  const template =
    CONTENT[locale][key] ?? (MESSAGES[locale] as Record<string, string>)[key] ?? fallback;
  if (!params) return template;
  return template.replace(/\{(\w+)\}/g, (whole, name: string) =>
    name in params ? String(params[name]) : whole,
  );
}

/** Picks `<base>.one` or `<base>.other` by the language's plural rule; `{count}` is filled in. */
export function translatePlural(
  locale: Locale,
  base: string,
  count: number,
  params?: Record<string, string | number>,
): string {
  const form = new Intl.PluralRules(locale).select(count) === "one" ? "one" : "other";
  return translateLoose(locale, `${base}.${form}`, `${count}`, { count, ...params });
}

/**
 * Existing validators and the auth-error mapper produce English sentences. This maps those exact
 * sentences to message keys so they can be shown in the user's language without rewriting the
 * validators. Unknown text is returned unchanged.
 */
const KNOWN: Record<string, MessageKey> = {
  "Enter your email address.": "err.emailRequired",
  "That email is too long.": "err.emailTooLong",
  "Enter a valid email address, like name@example.com.": "err.emailInvalid",
  "Enter your password.": "err.passwordRequired",
  "Tell us what to call you.": "err.nameRequired",
  "Keep it under 50 characters.": "err.nameTooLong",
  "Choose a valid time zone.": "err.timeZoneInvalid",
  "That email and password don't match. Check them and try again.": "err.invalidCredentials",
  "Please confirm your email first — open the link we sent to your inbox.": "err.emailNotConfirmed",
  "That password is too easy to guess. Try a longer, less common one.": "err.weakPassword",
  "Your new password must be different from your current one.": "err.samePassword",
  "That email address can't be used. Check it for typos.": "err.invalidEmail",
  "Too many attempts. Please wait a minute and try again.": "err.rateLimited",
  "We couldn't reach Mentalist. Check your connection and try again.": "err.network",
  "New sign-ups are closed right now.": "err.signupDisabled",
  "Something went wrong. Please try again.": "err.generic",
  "Check your name and time zone, then try again.": "err.profileInvalid",
  "Repeat your password.": "err.repeatPassword",
  "Repeat your new password.": "err.repeatNewPassword",
  "Passwords don't match.": "err.passwordsMismatch",
  "Use at least 8 characters.": "err.passwordShort",
  "Use at most 72 characters.": "err.passwordLong",
  "Include at least one letter.": "err.passwordLetter",
  "Include at least one number.": "err.passwordNumber",
  "Give your palace a name.": "err.palaceName",
  "Give the room a name.": "err.roomName",
  "Choose a room type.": "err.roomType",
  "Give the stop a name.": "err.stopName",
  "Give the memory a short title.": "err.memoryTitle",
  "Add the answer to your question.": "err.addAnswer",
  "Add the question this answers.": "err.addQuestion",
  "Fill this in so you can find it later.": "err.fillThis",
  "Add what you want to recall.": "err.addRecall",
  "Keep it under 300 characters.": "err.under300",
  "Your session has ended. Please sign in again.": "err.session",
  "You don't have access to that.": "err.permission",
  "We couldn't find that item. It may have been deleted.": "err.notFound",
  "That already exists.": "err.duplicate",
  "Some details aren't valid. Check them and try again.": "err.invalid",
  "This is still linked to other items, so it can't be removed yet.": "err.linked",
};

export function translateKnown(locale: Locale, english: string | undefined): string | undefined {
  if (!english) return english;
  const key = KNOWN[english];
  if (key) return translate(locale, key);
  const under = /^Keep it under (\d+) characters\.$/.exec(english);
  return under ? translate(locale, "err.keepUnder", { max: under[1] ?? "" }) : english;
}
