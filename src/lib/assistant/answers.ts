import { normalizeText } from "@/lib/lessons/text";

/** The guided answers the assistant can give. Texts live in the language files. */
export const ASSISTANT_TOPICS = ["planets", "mnemonic", "associations", "palace"] as const;
export type AssistantTopic = (typeof ASSISTANT_TOPICS)[number];

/** Every topic has this many numbered steps (texts: asst.a.<topic>.s0 … s3). */
export const STEPS_PER_TOPIC = 4;

export const TOPIC_METHOD: Partial<Record<AssistantTopic, string>> = {
  planets: "first-letter",
  mnemonic: "mnemonics",
  associations: "visual-association",
};

// Checked in order, on accent-free lowercase text, so "Palácio" and "palace" both match.
const MATCHERS: [AssistantTopic, RegExp][] = [
  ["palace", /palac|loci/],
  ["planets", /planet/],
  ["mnemonic", /mnem|acronym|acronimo|sigla|acrost/],
  ["associations", /associa|asocia|imagin|visual/],
];

/** Finds the guided answer that fits what the person typed, or null when none does. */
export function matchTopic(text: string): AssistantTopic | null {
  const normalized = normalizeText(text);
  return MATCHERS.find(([, pattern]) => pattern.test(normalized))?.[0] ?? null;
}

/** Items a person listed, split by new lines, commas or semicolons (text after a ":" if any). */
export function parseItems(text: string): string[] {
  const afterColon = text.includes(":") ? text.slice(text.indexOf(":") + 1) : text;
  return afterColon
    .split(/[\n,;]+/)
    .map((item) => item.trim())
    .filter(Boolean)
    .slice(0, 30);
}

/** The first letter of each item, upper-cased, skipping items that start with a non-letter. */
export function initialsOf(items: string[]): string[] {
  return items
    .map((item) => normalizeText(item).charAt(0).toUpperCase())
    .filter((letter) => /[A-Z]/.test(letter));
}
