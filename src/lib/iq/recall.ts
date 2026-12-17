import { int, placeAnswer, shuffle, type ChoiceItem, type Rng } from "./types";

/**
 * Associative memory (Glr): learn pairs of a symbol and a two-digit code, then say which code
 * went with each symbol. Symbols and numbers keep the task free of any language.
 */
export const RECALL_SYMBOLS = [
  "◐",
  "◑",
  "◒",
  "◓",
  "▤",
  "▥",
  "▧",
  "▨",
  "⬒",
  "⬓",
  "✢",
  "✣",
  "☾",
  "✦",
  "♜",
  "♞",
];
export const RECALL_PAIRS = 8;
/** How long the pairs stay on screen to be learned. */
export const RECALL_STUDY_SECONDS = 40;

export interface RecallPair {
  symbol: string;
  code: number;
}

export interface RecallRound {
  pairs: RecallPair[];
  items: ChoiceItem[];
}

export function makeRecallRound(rng: Rng, count = RECALL_PAIRS): RecallRound {
  const symbols = shuffle(RECALL_SYMBOLS, rng).slice(0, count);
  const used = new Set<number>();
  const pairs: RecallPair[] = symbols.map((symbol) => {
    let code = int(rng, 10, 99);
    while (used.has(code)) code = int(rng, 10, 99);
    used.add(code);
    return { symbol, code };
  });
  // Wrong options are other codes from the same list, so the answer can only be remembered, not guessed.
  const items = shuffle(pairs, rng).map((pair, i): ChoiceItem => {
    const others = shuffle(
      pairs.filter((p) => p !== pair),
      rng,
    )
      .slice(0, 3)
      .map((p) => String(p.code));
    const placed = placeAnswer(String(pair.code), others, rng);
    return {
      id: `r${i}-${pair.symbol}-${pair.code}`,
      domain: "recall",
      weight: 1,
      stem: { kind: "recall", symbol: pair.symbol },
      options: placed.options.map((text) => ({ kind: "text", text })),
      answer: placed.answer,
    };
  });
  return { pairs, items };
}
