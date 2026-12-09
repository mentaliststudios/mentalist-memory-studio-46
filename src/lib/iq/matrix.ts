import { int, placeAnswer, shuffle, type ChoiceItem, type Glyph, type Rng } from "./types";

/**
 * Matrix reasoning in the style of Raven's matrices: a 3×3 grid of figures where the last one is
 * missing. Each attribute (shape, fill, size) follows its own rule, value = (a·row + b·col + k) mod 3:
 *   a=0,b≠0  the attribute changes step by step along each row
 *   a≠0,b=0  the attribute is the same inside a row but changes from row to row
 *   a≠0,b≠0  every value appears once per row and once per column
 *   a=0,b=0  the attribute never changes
 * Because the rule is exact, exactly one option completes the pattern.
 */
interface Rule {
  a: number;
  b: number;
  k: number;
}

const ATTRS = ["shape", "fill", "size"] as const;
type Attr = (typeof ATTRS)[number];

const nonZero = (rng: Rng) => int(rng, 1, 2);
const rule = (a: number, b: number, rng: Rng): Rule => ({ a, b, k: int(rng, 0, 2) });

/** Rules for each difficulty (1–6): more attributes change, and the rules get less obvious. */
function rulesFor(level: number, rng: Rng): Rule[] {
  const none = () => rule(0, 0, rng);
  switch (level) {
    case 1:
      return [rule(0, nonZero(rng), rng), none(), none()];
    case 2:
      return [rule(nonZero(rng), nonZero(rng), rng), none(), none()];
    case 3:
      return [rule(0, nonZero(rng), rng), rule(0, nonZero(rng), rng), none()];
    case 4:
      return [rule(0, nonZero(rng), rng), rule(nonZero(rng), nonZero(rng), rng), none()];
    case 5:
      return [
        rule(0, nonZero(rng), rng),
        rule(nonZero(rng), 0, rng),
        rule(nonZero(rng), nonZero(rng), rng),
      ];
    default:
      return [rule(1, 1, rng), rule(1, 2, rng), rule(nonZero(rng), nonZero(rng), rng)];
  }
}

const value = (r: Rule, row: number, col: number) => (r.a * row + r.b * col + r.k) % 3;

export function glyphKey(g: Glyph): string {
  return `${g.shape}${g.fill}${g.size}`;
}

export function makeMatrixItem(level: number, rng: Rng): ChoiceItem {
  const rules = rulesFor(level, rng);
  // Which attribute gets which rule is shuffled, so the same level never looks the same twice.
  const byAttr = {} as Record<Attr, Rule>;
  shuffle([...ATTRS], rng).forEach((attr, i) => (byAttr[attr] = rules[i]));

  const at = (row: number, col: number): Glyph => ({
    shape: value(byAttr.shape, row, col),
    fill: value(byAttr.fill, row, col),
    size: value(byAttr.size, row, col),
  });

  const cells: (Glyph | null)[] = [];
  for (let row = 0; row < 3; row++) for (let col = 0; col < 3; col++) cells.push(at(row, col));
  const correct = at(2, 2);
  cells[8] = null;

  // Wrong options are the right answer with one attribute (or two) changed: the closer they
  // look to the answer, the more the person has to understand every rule.
  const seen = new Set([glyphKey(correct)]);
  const wrong: Glyph[] = [];
  let guard = 0;
  while (wrong.length < 4 && guard++ < 200) {
    const g = { ...correct };
    const changes = wrong.length < 3 ? 1 : 2;
    for (const attr of shuffle([...ATTRS], rng).slice(0, changes)) {
      g[attr] = (g[attr] + int(rng, 1, 2)) % 3;
    }
    if (!seen.has(glyphKey(g))) {
      seen.add(glyphKey(g));
      wrong.push(g);
    }
  }
  const { options, answer } = placeAnswer(correct, wrong, rng);
  return {
    id: `m${level}-${cells.map((c) => (c ? glyphKey(c) : "x")).join("")}`,
    domain: "fluid",
    weight: level,
    stem: { kind: "matrix", cells },
    options: options.map((glyph) => ({ kind: "glyph", glyph })),
    answer,
  };
}
