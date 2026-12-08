import type { MethodSpace } from "@/config/methodSpaces";
import type { Lesson, PracticeRound } from "@/config/lessons";
import type { Practice } from "@/config/practices";
import type { Technique } from "@/config/techniques";
import type { TrainingCategory } from "@/config/training";
import { PAIR_POOL, type WordPair } from "@/lib/lessons/association";
import { DIGIT_SOUNDS, WORDS } from "@/lib/lessons/majorSystem";
import { RECALL_FACTS, type RecallFact } from "@/lib/lessons/recall";
import { ASSOCIATION_POOL, JOB_POOL, WORD_POOL, type Pair } from "@/lib/training/exercises";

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
    extras: s.extras.map((x, n) => ({
      prompt: f(`ex${n}p`, x.prompt),
      answer: f(`ex${n}a`, x.answer),
      ...(x.notes ? { notes: f(`ex${n}n`, x.notes) } : {}),
    })),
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

/** Job names for the active language. */
export function jobPool(tt: Lookup): string[] {
  return tt("pool.jobs", JOB_POOL.join("|")).split("|");
}

/** Cue/partner pairs for the active language. */
export function pairPool(tt: Lookup): Pair[] {
  const raw = tt("pool.pairs", ASSOCIATION_POOL.map((p) => `${p.cue}~${p.partner}`).join("|"));
  return raw.split("|").map((item) => {
    const [cue = "", partner = ""] = item.split("~");
    return { cue, partner };
  });
}

/** Splits a "|"-joined list stored in a content key; falls back to the English list. */
const list = (tt: Lookup, key: string, fallback: readonly string[]) =>
  tt(key, fallback.join("|")).split("|");

function localizeRound(tt: Lookup, base: string, round: PracticeRound): PracticeRound {
  const prompt = tt(`${base}.prompt`, round.prompt);
  const placeholder = tt(`${base}.placeholder`, round.placeholder);
  return "letters" in round
    ? { prompt, placeholder, letters: list(tt, `${base}.letters`, round.letters) }
    : {
        ...round,
        prompt,
        placeholder,
        items: list(tt, `${base}.items`, round.items),
      };
}

/** A lesson with its title, step texts, button label and "try it now" round in the active language. */
export function lessonText(tt: Lookup, lesson: Lesson): Lesson {
  const id = lesson.techniqueId;
  return {
    ...lesson,
    title: tt(`lesson.${id}.title`, lesson.title),
    steps: lesson.steps.map((step, i) => ({
      ...step,
      title: tt(`lesson.${id}.s${i}.title`, step.title),
      caption: tt(`lesson.${id}.s${i}.caption`, step.caption),
    })),
    ...(lesson.cta
      ? { cta: { ...lesson.cta, label: tt(`lesson.${id}.cta`, lesson.cta.label) } }
      : {}),
    ...(lesson.practice
      ? { practice: localizeRound(tt, `lesson.${id}.practice`, lesson.practice) }
      : {}),
  };
}

/** A method's practice (route description, noun, rounds) in the active language. */
export function practiceText(tt: Lookup, id: string, practice: Practice): Practice {
  if (practice.kind === "route") {
    return { ...practice, description: tt(`rp.${id}.description`, practice.description) };
  }
  if (practice.kind === "rounds") {
    return {
      ...practice,
      noun: tt(`rp.${id}.noun`, practice.noun),
      rounds: practice.rounds.map((round, i) => localizeRound(tt, `rp.${id}.${i}`, round)),
    };
  }
  return practice;
}

/** Word pairs for the Visual Association practice in the active language. */
export function practicePairs(tt: Lookup): WordPair[] {
  const raw = tt("ap.pairs", PAIR_POOL.map((p) => `${p.cue}~${p.partner}`).join("|"));
  return raw.split("|").map((item) => {
    const [cue = "", partner = ""] = item.split("~");
    return { cue, partner };
  });
}

/** Questions and answers for the Active Recall practice in the active language. */
export function recallFacts(tt: Lookup): RecallFact[] {
  return RECALL_FACTS.map((fact, i) => {
    const accept = tt(`rf.${i}.accept`, (fact.accept ?? []).join("|"));
    return {
      question: tt(`rf.${i}.q`, fact.question),
      answer: tt(`rf.${i}.a`, fact.answer),
      ...(accept ? { accept: accept.split("|") } : {}),
    };
  });
}

/** Digit sounds and example words for the Major System quiz in the active language. */
export function majorSystemText(tt: Lookup) {
  const sounds = Object.fromEntries(
    Object.entries(DIGIT_SOUNDS).map(([digit, sound]) => [digit, tt(`ms.sound.${digit}`, sound)]),
  );
  const raw = tt("ms.words", WORDS.map((w) => `${w.word}:${w.digits}`).join("|"));
  const words = raw.split("|").map((item) => {
    const [word = "", digits = ""] = item.split(":");
    return { word, digits };
  });
  return { sounds, words };
}
