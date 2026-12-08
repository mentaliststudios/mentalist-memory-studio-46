import { supabase } from "@/integrations/supabase/client";
import { removeAllMyMemoryImages } from "./memoryImages";

/** Every table that holds the signed-in person's own rows (row security limits each to them). */
const EXPORT_TABLES = [
  "profiles",
  "memory_palaces",
  "palace_rooms",
  "palace_locations",
  "memory_items",
  "method_items",
  "review_schedule",
  "review_events",
  "practice_sessions",
] as const;

const PAGE_SIZE = 1000;

async function fetchAll(table: (typeof EXPORT_TABLES)[number]): Promise<unknown[]> {
  const rows: unknown[] = [];
  for (let from = 0; ; from += PAGE_SIZE) {
    const { data, error } = await supabase
      .from(table)
      .select("*")
      .order("id")
      .range(from, from + PAGE_SIZE - 1);
    if (error) throw error;
    rows.push(...data);
    if (data.length < PAGE_SIZE) return rows;
  }
}

/** Everything the person saved, as one plain object ready to be written to a JSON file. */
export async function collectMyData(account: { id: string; email: string }) {
  const tables: Record<string, unknown[]> = {};
  for (const table of EXPORT_TABLES) tables[table] = await fetchAll(table);
  return { exportedAt: new Date().toISOString(), account, tables };
}

/** Hands the object to the browser as a downloaded .json file. */
export function downloadJson(data: unknown, filename: string): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

/** Starts the confirmation flow for a new email; the address only changes once it is confirmed. */
export async function requestEmailChange(email: string): Promise<void> {
  const { error } = await supabase.auth.updateUser(
    { email },
    { emailRedirectTo: `${window.location.origin}/login` },
  );
  if (error) throw error;
}

/** Permanently deletes the signed-in account and everything it owns. */
export async function deleteMyAccount(): Promise<void> {
  // Uploaded images are files, not rows, so the database cascade can't remove them.
  const { data } = await supabase.auth.getSession();
  if (data.session) await removeAllMyMemoryImages(data.session.user.id);
  const { error } = await supabase.rpc("delete_my_account");
  if (error) throw error;
  await supabase.auth.signOut({ scope: "local" });
}
