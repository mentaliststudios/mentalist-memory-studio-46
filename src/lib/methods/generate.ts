import { methodItemSchema, type MethodItemValues } from "@/lib/data/validation";

/** Most cards one paste can make. */
export const GENERATE_MAX = 60;
const MIN_CLOZE_WORDS = 6;
const BLANK = "_____";

const clean = (s: string) => s.replace(/\s+/g, " ").trim();

/** "Question? Answer" on one line. */
function fromQuestion(line: string): MethodItemValues | null {
  const i = line.indexOf("?");
  if (i < 3 || i >= line.length - 1) return null;
  const answer = clean(line.slice(i + 1));
  return answer ? { prompt: clean(line.slice(0, i + 1)), answer, notes: "" } : null;
}

/** "term: meaning", "term - meaning", "term = meaning" (short term, longer meaning). */
function fromDefinition(line: string): MethodItemValues | null {
  const match = /^(.{2,60}?)\s*(?::|=|\s[-–—]\s)\s*(.+)$/.exec(line);
  if (!match) return null;
  const [, term = "", meaning = ""] = match;
  if (!meaning.trim() || term.split(/\s+/).length > 6) return null;
  return { prompt: clean(term), answer: clean(meaning), notes: "" };
}

/** Hides the most memorable word of a sentence: a number first, then the longest word. */
function fromSentence(sentence: string): MethodItemValues | null {
  const words = sentence.split(/\s+/).filter(Boolean);
  if (words.length < MIN_CLOZE_WORDS) return null;
  let target = -1;
  let best = 0;
  words.forEach((w, i) => {
    const core = w.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, "");
    if (core.length < 4) return;
    // Numbers beat long words; later words slightly beat earlier ones on ties.
    const score = (/\d/.test(core) ? 100 : 0) + core.length + i / 100;
    if (score > best) {
      best = score;
      target = i;
    }
  });
  if (target < 0) return null;
  const word = words[target] ?? "";
  const core = word.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, "");
  const blanked = words.map((w, i) => (i === target ? w.replace(core, BLANK) : w)).join(" ");
  return { prompt: clean(blanked), answer: core, notes: "" };
}

/**
 * Turns pasted notes into flashcards, with no network and no AI:
 * lines with a question mark or a "term: meaning" shape become Q&A cards,
 * other sentences become fill-in-the-blank cards.
 */
export function generateCards(text: string): MethodItemValues[] {
  const out: MethodItemValues[] = [];
  const seen = new Set<string>();
  const push = (card: MethodItemValues | null) => {
    if (!card || out.length >= GENERATE_MAX) return;
    const parsed = methodItemSchema.safeParse(card);
    if (!parsed.success) return;
    const key = parsed.data.prompt.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    out.push(parsed.data);
  };

  for (const raw of text.split(/\r?\n/)) {
    const line = clean(raw.replace(/^[-*•\d.)\s]+(?=\S)/, ""));
    if (!line) continue;
    const direct = fromQuestion(line) ?? fromDefinition(line);
    if (direct) {
      push(direct);
      continue;
    }
    for (const sentence of line.split(/(?<=[.!])\s+/)) push(fromSentence(sentence));
  }
  return out;
}
