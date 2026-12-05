import { z } from "zod";

import { METHOD_FIELD_MAX_LENGTH } from "@/config/methodSpaces";
import { ROOM_TYPES } from "@/config/rooms";
import { DISPLAY_NAME_MAX_LENGTH } from "@/lib/auth/validation";

export const PALACE_NAME_MAX_LENGTH = 80;
export const PALACE_DESCRIPTION_MAX_LENGTH = 500;
export const ROOM_NAME_MAX_LENGTH = 80;
export const LOCATION_NAME_MAX_LENGTH = 80;
export const LOCATION_DESCRIPTION_MAX_LENGTH = 300;
export const MEMORY_TITLE_MAX_LENGTH = 120;
export const MEMORY_SOURCE_MAX_LENGTH = 5000;
export const MEMORY_RECALL_MAX_LENGTH = 500;
export const MEMORY_TRICK_MAX_LENGTH = 1000;

/** True when the browser recognises the IANA time zone name. */
export function isValidTimeZone(value: string): boolean {
  if (!value) return false;
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: value });
    return true;
  } catch {
    return false;
  }
}

// Strip control characters so names render safely everywhere.
export const cleanText = (v: string) =>
  [...v]
    .filter((ch) => ch.charCodeAt(0) >= 32 || ch === "\n")
    .join("")
    .trim();

export const profileSchema = z.object({
  displayName: z
    .string()
    .transform(cleanText)
    .pipe(
      z
        .string()
        .min(1, "Tell us what to call you.")
        .max(DISPLAY_NAME_MAX_LENGTH, `Keep it under ${DISPLAY_NAME_MAX_LENGTH} characters.`),
    ),
  timezone: z.string().trim().refine(isValidTimeZone, "Choose a valid time zone."),
});

const methodText = (required: string) =>
  z
    .string()
    .transform(cleanText)
    .pipe(
      z
        .string()
        .min(1, required)
        .max(METHOD_FIELD_MAX_LENGTH, `Keep it under ${METHOD_FIELD_MAX_LENGTH} characters.`),
    );

export const methodItemSchema = z.object({
  prompt: methodText("Fill this in so you can find it later."),
  answer: methodText("Add what you want to recall."),
  notes: z
    .string()
    .transform(cleanText)
    .pipe(
      z
        .string()
        .max(METHOD_FIELD_MAX_LENGTH, `Keep it under ${METHOD_FIELD_MAX_LENGTH} characters.`),
    ),
});

export const palaceSchema = z.object({
  name: z
    .string()
    .transform(cleanText)
    .pipe(
      z
        .string()
        .min(1, "Give your palace a name.")
        .max(PALACE_NAME_MAX_LENGTH, `Keep it under ${PALACE_NAME_MAX_LENGTH} characters.`),
    ),
  description: z
    .string()
    .transform(cleanText)
    .pipe(
      z
        .string()
        .max(
          PALACE_DESCRIPTION_MAX_LENGTH,
          `Keep it under ${PALACE_DESCRIPTION_MAX_LENGTH} characters.`,
        ),
    ),
});

export const roomSchema = z.object({
  name: z
    .string()
    .transform(cleanText)
    .pipe(
      z
        .string()
        .min(1, "Give the room a name.")
        .max(ROOM_NAME_MAX_LENGTH, `Keep it under ${ROOM_NAME_MAX_LENGTH} characters.`),
    ),
  roomType: z.string().refine((v) => ROOM_TYPES.some((t) => t.id === v), "Choose a room type."),
});

export const locationSchema = z.object({
  name: z
    .string()
    .transform(cleanText)
    .pipe(
      z
        .string()
        .min(1, "Give the stop a name.")
        .max(LOCATION_NAME_MAX_LENGTH, `Keep it under ${LOCATION_NAME_MAX_LENGTH} characters.`),
    ),
  description: z
    .string()
    .transform(cleanText)
    .pipe(
      z
        .string()
        .max(
          LOCATION_DESCRIPTION_MAX_LENGTH,
          `Keep it under ${LOCATION_DESCRIPTION_MAX_LENGTH} characters.`,
        ),
    ),
});

/** Optional free text: cleaned, trimmed, and capped. */
const optionalText = (max: number) =>
  z
    .string()
    .transform(cleanText)
    .pipe(z.string().max(max, `Keep it under ${max} characters.`));

export const memorySchema = z
  .object({
    title: z
      .string()
      .transform(cleanText)
      .pipe(
        z
          .string()
          .min(1, "Give the memory a short title.")
          .max(MEMORY_TITLE_MAX_LENGTH, `Keep it under ${MEMORY_TITLE_MAX_LENGTH} characters.`),
      ),
    sourceText: optionalText(MEMORY_SOURCE_MAX_LENGTH),
    visualAssociation: optionalText(MEMORY_TRICK_MAX_LENGTH),
    mnemonic: optionalText(MEMORY_TRICK_MAX_LENGTH),
    recallPrompt: optionalText(MEMORY_RECALL_MAX_LENGTH),
    recallAnswer: optionalText(MEMORY_RECALL_MAX_LENGTH),
  })
  // A practice question needs its answer, and an answer needs its question.
  .superRefine((value, ctx) => {
    if (value.recallPrompt && !value.recallAnswer) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["recallAnswer"],
        message: "Add the answer to your question.",
      });
    }
    if (value.recallAnswer && !value.recallPrompt) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["recallPrompt"],
        message: "Add the question this answers.",
      });
    }
  });

export type ProfileFormInput = z.input<typeof profileSchema>;
export type ProfileValues = z.output<typeof profileSchema>;
export type MethodItemFormInput = z.input<typeof methodItemSchema>;
export type MethodItemValues = z.output<typeof methodItemSchema>;
export type PalaceFormInput = z.input<typeof palaceSchema>;
export type PalaceValues = z.output<typeof palaceSchema>;
export type RoomFormInput = z.input<typeof roomSchema>;
export type RoomValues = z.output<typeof roomSchema>;
export type LocationFormInput = z.input<typeof locationSchema>;
export type LocationValues = z.output<typeof locationSchema>;
export type MemoryFormInput = z.input<typeof memorySchema>;
export type MemoryValues = z.output<typeof memorySchema>;
