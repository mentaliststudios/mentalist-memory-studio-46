/** Checks a first-letter phrase: one word per letter, each starting with that letter. */
export type LetterState = "ok" | "wrong" | "pending";

export interface PhraseCheck {
  states: LetterState[];
  /** True when every letter has a matching word and there are no extra words. */
  complete: boolean;
  /** Words typed beyond the number of letters. */
  extraWords: number;
}

const initial = (word: string) =>
  word
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/^[^\p{L}\p{N}]+/u, "")
    .charAt(0)
    .toLowerCase();

export function checkPhrase(phrase: string, letters: string[]): PhraseCheck {
  const words = phrase.trim().split(/\s+/).filter(Boolean);
  const states = letters.map<LetterState>((letter, i) => {
    const word = words[i];
    if (!word) return "pending";
    return initial(word) === initial(letter) ? "ok" : "wrong";
  });
  const extraWords = Math.max(0, words.length - letters.length);
  return {
    states,
    complete: states.every((s) => s === "ok") && extraWords === 0,
    extraWords,
  };
}
