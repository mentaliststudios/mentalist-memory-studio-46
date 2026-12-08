import { isDue, type MethodItem } from "@/lib/data/methodItems";
import { normalizeText } from "@/lib/lessons/text";

export type CollectionFilter = "all" | "due" | "scheduled";
export type CollectionSort = "newest" | "oldest" | "az" | "due";

export interface CollectionView {
  query: string;
  filter: CollectionFilter;
  sort: CollectionSort;
}

/** Search, filter and sort a person's items. Searching ignores case and accents. */
export function viewItems(
  items: MethodItem[],
  { query, filter, sort }: CollectionView,
  now: Date = new Date(),
): MethodItem[] {
  const needle = normalizeText(query);
  const kept = items.filter((item) => {
    if (filter === "due" && !isDue(item, now)) return false;
    if (filter === "scheduled" && isDue(item, now)) return false;
    if (!needle) return true;
    return normalizeText(`${item.prompt} ${item.answer} ${item.notes ?? ""}`).includes(needle);
  });
  const time = (iso: string) => new Date(iso).getTime();
  const sorted = [...kept];
  if (sort === "oldest") sorted.sort((a, b) => time(a.createdAt) - time(b.createdAt));
  else if (sort === "newest") sorted.sort((a, b) => time(b.createdAt) - time(a.createdAt));
  else if (sort === "due") sorted.sort((a, b) => time(a.dueAt) - time(b.dueAt));
  else sorted.sort((a, b) => a.prompt.localeCompare(b.prompt));
  return sorted;
}
