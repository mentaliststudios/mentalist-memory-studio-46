import type { MethodSpace } from "@/config/methodSpaces";
import type { Technique } from "@/config/techniques";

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
