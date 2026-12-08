import type { MethodItem } from "@/lib/data/methodItems";
import { methodItemSchema, type MethodItemValues } from "@/lib/data/validation";

/** Most lines read from one paste, so a huge paste cannot freeze the page. */
export const IMPORT_MAX_LINES = 500;

export interface ImportPreview {
  valid: MethodItemValues[];
  skipped: number;
}

/** Reads "prompt | answer | notes" lines (notes optional). Bad or empty lines are skipped. */
export function parseImport(text: string): ImportPreview {
  const valid: MethodItemValues[] = [];
  let skipped = 0;
  const lines = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, IMPORT_MAX_LINES);
  for (const line of lines) {
    const [prompt = "", answer = "", ...rest] = line.split("|");
    const parsed = methodItemSchema.safeParse({ prompt, answer, notes: rest.join("|") });
    if (parsed.success) valid.push(parsed.data);
    else skipped += 1;
  }
  return { valid, skipped };
}

/** Spreadsheet programs run text starting with these as a formula; a leading quote defuses it. */
const FORMULA_START = /^[=+\-@\t\r]/;

function csvCell(value: string): string {
  const safe = FORMULA_START.test(value) ? `'${value}` : value;
  return /[",\n\r]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
}

/** The items as CSV with a header row (prompt, answer, notes, next review). */
export function toCsv(items: MethodItem[], header: string[]): string {
  const rows = items.map((item) =>
    [item.prompt, item.answer, item.notes ?? "", item.dueAt.slice(0, 10)].map(csvCell).join(","),
  );
  return [header.map(csvCell).join(","), ...rows].join("\r\n");
}
