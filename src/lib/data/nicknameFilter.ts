/**
 * A light filter for public nicknames: names that pretend to be the app or its staff, and common
 * insults in English, Spanish and Portuguese. It runs in the browser only, so it keeps honest
 * mistakes out but cannot stop someone who skips the app; real moderation needs a server-side rule.
 * Words that sit inside harmless ones ("therapist", "computador", "enviado") are left out on purpose.
 */
const LOOKALIKE: Record<string, string> = {
  "0": "o",
  "1": "i",
  "3": "e",
  "4": "a",
  "5": "s",
  "7": "t",
  "@": "a",
  $: "s",
};

/** Lower-case, no accents, no separators, digits that stand for letters turned into letters. */
export function normalizeNickname(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[0134578@$]/g, (c) => LOOKALIKE[c] ?? c)
    .replace(/[^a-z]/g, "");
}

const RESERVED = [
  "mentalist",
  "admin",
  "administrator",
  "moderator",
  "staff",
  "support",
  "official",
];

const INSULTS = [
  "fuck",
  "shit",
  "bitch",
  "asshole",
  "mierda",
  "pendejo",
  "cabron",
  "caralho",
  "porra",
  "merda",
  "buceta",
  "cuzao",
  "arrombado",
];

export type NicknameProblem = "reserved" | "offensive" | null;

export function nicknameProblem(value: string): NicknameProblem {
  const plain = normalizeNickname(value);
  if (RESERVED.some((word) => plain.includes(word))) return "reserved";
  if (INSULTS.some((word) => plain.includes(word))) return "offensive";
  return null;
}
