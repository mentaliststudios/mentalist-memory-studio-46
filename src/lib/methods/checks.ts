import { normalizeText } from "@/lib/lessons/text";

export type LetterCheck = "initials" | "acronym";

/** "Mercury, Venus; Earth" -> ["Mercury", "Venus", "Earth"] */
export function splitList(text: string): string[] {
  return text
    .split(/[\n,;]+/)
    .map((part) => part.trim())
    .filter(Boolean);
}

const firstLetter = (word: string): string => normalizeText(word).charAt(0).toUpperCase();

/** First letter of each list item, in order. */
export function listInitials(prompt: string): string[] {
  return splitList(prompt).map(firstLetter).filter(Boolean);
}

/** First letter of each word of a phrase. */
export function phraseInitials(answer: string): string[] {
  return normalizeText(answer)
    .split(" ")
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase());
}

export interface LetterCheckResult {
  /** null = not enough typed yet to judge. */
  ok: boolean | null;
  expected: string[];
}

/**
 * Soft hint, never a blocker.
 * "initials": the phrase's words start with the list's letters, in order.
 * "acronym": the acronym uses exactly the list's first letters (any order).
 */
export function checkLetters(kind: LetterCheck, prompt: string, answer: string): LetterCheckResult {
  const expected = listInitials(prompt);
  if (expected.length < 2 || !answer.trim()) return { ok: null, expected };
  if (kind === "initials") {
    const got = phraseInitials(answer);
    return {
      ok: got.length === expected.length && got.every((l, i) => l === expected[i]),
      expected,
    };
  }
  const letters = [...normalizeText(answer).replace(/\s/g, "").toUpperCase()];
  const sorted = (a: string[]) => [...a].sort().join("");
  return { ok: sorted(letters) === sorted(expected), expected };
}
