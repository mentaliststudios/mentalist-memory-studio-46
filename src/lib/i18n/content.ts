import type { MethodSpace } from "@/config/methodSpaces";
import type { Technique } from "@/config/techniques";
import type { TrainingCategory } from "@/config/training";
import { ASSOCIATION_POOL, WORD_POOL, type Pair } from "@/lib/training/exercises";

type Lookup = (key: string, fallback: string) => string;

/** A technique's texts in the active language; English comes from the config itself. */
export function techniqueText(tt: Lookup, t: Technique) {
  return {
    name: tt(`tech.${t.id}.name`, t.name),
    description: tt(`tech.${t.id}.description`, t.description),
    level: tt(`level.${t.level}`, t.level),
    example: t.example
      ? {
          cue: tt(`tech.${t.id}.cue`, t.example.cue),
          meaning: tt(`tech.${t.id}.meaning`, t.example.meaning),
        }
      : undefined,
  };
}

/** A method space's labels, examples and wording in the active language. */
export function spaceText(tt: Lookup, id: string, s: MethodSpace): MethodSpace {
  const f = (field: string, fallback: string) => tt(`space.${id}.${field}`, fallback);
  const notes = s.example.notes;
  return {
    ...s,
    noun: f("noun", s.noun),
    plural: f("plural", s.plural),
    promptLabel: f("promptLabel", s.promptLabel),
    ...(s.promptHint ? { promptHint: f("promptHint", s.promptHint) } : {}),
    promptPlaceholder: f("promptPlaceholder", s.promptPlaceholder),
    answerLabel: f("answerLabel", s.answerLabel),
    answerPlaceholder: f("answerPlaceholder", s.answerPlaceholder),
    notesLabel: f("notesLabel", s.notesLabel),
    notesPlaceholder: f("notesPlaceholder", s.notesPlaceholder),
    reviewLead: f("reviewLead", s.reviewLead),
    emptyText: f("emptyText", s.emptyText),
    example: {
      prompt: f("examplePrompt", s.example.prompt),
      answer: f("exampleAnswer", s.example.answer),
      ...(notes ? { notes: f("exampleNotes", notes) } : {}),
    },
  };
}

/** A training category's texts in the active language. */
export function trainingText(tt: Lookup, c: TrainingCategory) {
  return {
    name: tt(`train.${c.id}.name`, c.name),
    description: tt(`train.${c.id}.description`, c.description),
    skills: c.skills.map((skill, i) => tt(`train.${c.id}.skill${i}`, skill)),
  };
}

/** The word list for the active language (English when no translation exists). */
export function wordPool(tt: Lookup): string[] {
  return tt("pool.words", WORD_POOL.join("|")).split("|");
}

/** Cue/partner pairs for the active language. */
export function pairPool(tt: Lookup): Pair[] {
  const raw = tt("pool.pairs", ASSOCIATION_POOL.map((p) => `${p.cue}~${p.partner}`).join("|"));
  return raw.split("|").map((item) => {
    const [cue = "", partner = ""] = item.split("~");
    return { cue, partner };
  });
}
