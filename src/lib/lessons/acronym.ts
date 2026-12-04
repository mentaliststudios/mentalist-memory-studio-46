/** Checks an acronym against a list of items: the first letters, in order or rearranged. */
export type AcronymState = "ok" | "wrong" | "pending";

export interface AcronymCheck {
  states: AcronymState[];
  /** Typed letters beyond (or outside) the expected first letters. */
  extra: number;
  complete: boolean;
}

const letterOf = (text: string) =>
  text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^\p{L}]/gu, "")
    .toUpperCase();

export const firstLetters = (items: string[]): string[] =>
  items.map((item) => letterOf(item).charAt(0));

export function checkAcronym(input: string, items: string[], ordered: boolean): AcronymCheck {
  const expected = firstLetters(items);
  const typed = [...letterOf(input)];

  if (ordered) {
    const states = expected.map<AcronymState>((letter, i) => {
      const got = typed[i];
      if (got === undefined) return "pending";
      return got === letter ? "ok" : "wrong";
    });
    const extra = Math.max(0, typed.length - expected.length);
    return { states, extra, complete: states.every((s) => s === "ok") && extra === 0 };
  }

  const pool = [...typed];
  const states = expected.map<AcronymState>((letter) => {
    const at = pool.indexOf(letter);
    if (at === -1) return "pending";
    pool.splice(at, 1);
    return "ok";
  });
  return {
    states,
    extra: pool.length,
    complete: states.every((s) => s === "ok") && pool.length === 0,
  };
}
