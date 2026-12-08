import { Download, Pencil, Plus, Trash2, Upload } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";

import { EmptyState } from "@/components/common/EmptyState";
import {
  MethodItemFormDialog,
  type MethodDialogState,
} from "@/components/methods/MethodItemFormDialog";
import { ExampleIdeas } from "@/components/methods/ExampleIdeas";
import { MethodImportDialog } from "@/components/methods/MethodImportDialog";
import { ConfirmDeleteDialog } from "@/components/palace/ConfirmDeleteDialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { MethodSpace } from "@/config/methodSpaces";
import { friendlyDataError } from "@/lib/data/errors";
import {
  isDue,
  METHOD_ITEMS_LIMIT,
  useDeleteMethodItem,
  useSaveMethodItem,
  type MethodItem,
} from "@/lib/data/methodItems";
import { useI18n } from "@/lib/i18n/preferences";
import {
  viewItems,
  type CollectionFilter,
  type CollectionSort,
} from "@/lib/methods/collectionView";
import { toCsv } from "@/lib/methods/transfer";
import { cn } from "@/lib/utils";

const selectClass =
  "h-10 rounded-xl border-2 border-border bg-card px-3 text-sm font-semibold text-foreground transition-colors hover:border-border-strong focus-visible:border-primary focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/15";

function downloadCsv(name: string, csv: string) {
  const url = URL.createObjectURL(new Blob([`\uFEFF${csv}`], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  URL.revokeObjectURL(url);
}

interface Props {
  userId: string;
  techniqueId: string;
  spec: MethodSpace;
  items: MethodItem[];
  icon: React.ComponentProps<typeof EmptyState>["icon"];
}

/** The person's own saved items for this method: add, edit, delete. */
export function MethodCollection({ userId, techniqueId, spec, items, icon }: Props) {
  const { t, tp, tk } = useI18n();
  const [dialog, setDialog] = useState<MethodDialogState | null>(null);
  const [toDelete, setToDelete] = useState<MethodItem | null>(null);
  const remove = useDeleteMethodItem(userId, techniqueId);
  const save = useSaveMethodItem(userId, techniqueId);
  const [importing, setImporting] = useState(false);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<CollectionFilter>("all");
  const [sort, setSort] = useState<CollectionSort>("newest");
  const shown = useMemo(
    () => viewItems(items, { query, filter, sort }),
    [items, query, filter, sort],
  );
  const full = items.length >= METHOD_ITEMS_LIMIT;

  const addExample = async () => {
    try {
      await save.mutateAsync({ values: spec.example });
      toast.success(t("mw.c.exampleAdded"));
    } catch (error) {
      toast.error(tk(friendlyDataError(error)) ?? "");
    }
  };

  const exportCsv = () =>
    downloadCsv(
      `${techniqueId}.csv`,
      toCsv(items, [
        t("mw.c.csvPrompt"),
        t("mw.c.csvAnswer"),
        t("mw.c.csvNotes"),
        t("mw.c.csvNext"),
      ]),
    );

  const confirmDelete = async () => {
    if (!toDelete) return;
    try {
      await remove.mutateAsync(toDelete.id);
      toast.success(t("mw.c.deleted"));
      setToDelete(null);
    } catch (error) {
      toast.error(tk(friendlyDataError(error)) ?? "");
    }
  };

  return (
    <div className="space-y-4">
      {items.length === 0 ? (
        <EmptyState
          icon={icon}
          title={t("mw.c.live", { plural: spec.plural })}
          description={spec.emptyText}
          action={
            <div className="flex flex-wrap justify-center gap-2">
              <Button onClick={() => setDialog({ mode: "create" })}>
                <Plus aria-hidden="true" /> {t("mw.c.addFirst", { noun: spec.noun })}
              </Button>
              <Button variant="soft" disabled={save.isPending} onClick={() => void addExample()}>
                {t("mw.c.addExample")}
              </Button>
              <Button variant="outline" onClick={() => setImporting(true)}>
                <Upload aria-hidden="true" /> {t("mw.c.import")}
              </Button>
            </div>
          }
        />
      ) : (
        <>
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm font-semibold text-muted-foreground">
              {tp("mw.c.count", items.length, { noun: spec.noun, plural: spec.plural })}
            </p>
            <Button onClick={() => setDialog({ mode: "create" })} disabled={full}>
              <Plus aria-hidden="true" /> {t("mw.c.new", { noun: spec.noun })}
            </Button>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              aria-label={t("mw.c.search")}
              placeholder={t("mw.c.search")}
              className={cn(selectClass, "min-w-0 flex-1 basis-40")}
            />
            <select
              aria-label={t("mw.c.filter")}
              className={selectClass}
              value={filter}
              onChange={(event) => setFilter(event.target.value as CollectionFilter)}
            >
              <option value="all">{t("mw.c.fAll")}</option>
              <option value="due">{t("mw.c.fDue")}</option>
              <option value="scheduled">{t("mw.c.fScheduled")}</option>
            </select>
            <select
              aria-label={t("mw.c.sort")}
              className={selectClass}
              value={sort}
              onChange={(event) => setSort(event.target.value as CollectionSort)}
            >
              <option value="newest">{t("mw.c.sNewest")}</option>
              <option value="oldest">{t("mw.c.sOldest")}</option>
              <option value="due">{t("mw.c.sDue")}</option>
              <option value="az">{t("mw.c.sAz")}</option>
            </select>
            <Button variant="outline" size="sm" onClick={exportCsv}>
              <Download aria-hidden="true" /> {t("mw.c.export")}
            </Button>
            <Button variant="outline" size="sm" onClick={() => setImporting(true)} disabled={full}>
              <Upload aria-hidden="true" /> {t("mw.c.import")}
            </Button>
          </div>
          {shown.length === 0 ? (
            <p className="panel p-5 text-center text-sm font-semibold text-muted-foreground">
              {t("mw.c.noMatch")}
            </p>
          ) : null}
          <ul className="stagger space-y-3">
            {shown.map((item) => (
              <li key={item.id} className="panel space-y-2 p-4">
                <div className="flex items-start justify-between gap-3">
                  <p className="min-w-0 break-words text-sm font-semibold text-muted-foreground">
                    {item.prompt}
                  </p>
                  <div className="flex shrink-0 items-center gap-1">
                    <Badge variant={isDue(item) ? "default" : "outline"}>
                      {isDue(item) ? t("mw.c.due") : t("mw.c.scheduled")}
                    </Badge>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={t("mw.c.editAria", { noun: spec.noun, prompt: item.prompt })}
                      onClick={() => setDialog({ mode: "edit", item })}
                    >
                      <Pencil aria-hidden="true" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={t("mw.c.deleteAria", { noun: spec.noun, prompt: item.prompt })}
                      onClick={() => setToDelete(item)}
                    >
                      <Trash2 aria-hidden="true" />
                    </Button>
                  </div>
                </div>
                <p className="break-words text-lg font-extrabold text-foreground">{item.answer}</p>
                {item.notes ? (
                  <p className={cn("break-words text-sm text-muted-foreground")}>{item.notes}</p>
                ) : null}
                <p className="text-xs font-semibold text-muted-foreground">
                  {item.repetitions > 0
                    ? tp("mw.c.reviewed", item.repetitions)
                    : t("mw.c.neverReviewed")}
                  {" · "}
                  {t("mw.c.next", { date: new Date(item.dueAt).toLocaleDateString() })}
                </p>
              </li>
            ))}
          </ul>
        </>
      )}

      <MethodItemFormDialog
        userId={userId}
        techniqueId={techniqueId}
        spec={spec}
        state={dialog}
        onClose={() => setDialog(null)}
      />
      <ExampleIdeas userId={userId} techniqueId={techniqueId} ideas={spec.extras} items={items} />
      <MethodImportDialog
        userId={userId}
        techniqueId={techniqueId}
        spec={spec}
        open={importing}
        savedCount={items.length}
        onClose={() => setImporting(false)}
      />
      <ConfirmDeleteDialog
        open={toDelete !== null}
        onOpenChange={(open) => !open && !remove.isPending && setToDelete(null)}
        title={t("mw.c.deleteTitle", { noun: spec.noun })}
        description={t("mw.c.deleteText")}
        confirmLabel={t("mw.c.delete")}
        pending={remove.isPending}
        onConfirm={() => void confirmDelete()}
      />
    </div>
  );
}
