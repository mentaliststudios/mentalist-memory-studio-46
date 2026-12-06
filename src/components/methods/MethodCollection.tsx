import { Pencil, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { EmptyState } from "@/components/common/EmptyState";
import {
  MethodItemFormDialog,
  type MethodDialogState,
} from "@/components/methods/MethodItemFormDialog";
import { ConfirmDeleteDialog } from "@/components/palace/ConfirmDeleteDialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { MethodSpace } from "@/config/methodSpaces";
import { friendlyDataError } from "@/lib/data/errors";
import { isDue, useDeleteMethodItem, type MethodItem } from "@/lib/data/methodItems";
import { useI18n } from "@/lib/i18n/preferences";
import { cn } from "@/lib/utils";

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
            <Button onClick={() => setDialog({ mode: "create" })}>
              <Plus aria-hidden="true" /> {t("mw.c.addFirst", { noun: spec.noun })}
            </Button>
          }
        />
      ) : (
        <>
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm font-semibold text-muted-foreground">
              {tp("mw.c.count", items.length, { noun: spec.noun, plural: spec.plural })}
            </p>
            <Button onClick={() => setDialog({ mode: "create" })}>
              <Plus aria-hidden="true" /> {t("mw.c.new", { noun: spec.noun })}
            </Button>
          </div>
          <ul className="stagger space-y-3">
            {items.map((item) => (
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
