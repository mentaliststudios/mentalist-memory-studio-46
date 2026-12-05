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
  const [dialog, setDialog] = useState<MethodDialogState | null>(null);
  const [toDelete, setToDelete] = useState<MethodItem | null>(null);
  const remove = useDeleteMethodItem(userId, techniqueId);

  const confirmDelete = async () => {
    if (!toDelete) return;
    try {
      await remove.mutateAsync(toDelete.id);
      toast.success("Deleted");
      setToDelete(null);
    } catch (error) {
      toast.error(friendlyDataError(error));
    }
  };

  return (
    <div className="space-y-4">
      {items.length === 0 ? (
        <EmptyState
          icon={icon}
          title={`Your ${spec.plural} live here`}
          description={spec.emptyText}
          action={
            <Button onClick={() => setDialog({ mode: "create" })}>
              <Plus aria-hidden="true" /> Add your first {spec.noun}
            </Button>
          }
        />
      ) : (
        <>
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm font-semibold text-muted-foreground">
              {items.length} {items.length === 1 ? spec.noun : spec.plural}
            </p>
            <Button onClick={() => setDialog({ mode: "create" })}>
              <Plus aria-hidden="true" /> New {spec.noun}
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
                      {isDue(item) ? "Due" : "Scheduled"}
                    </Badge>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`Edit ${spec.noun}: ${item.prompt}`}
                      onClick={() => setDialog({ mode: "edit", item })}
                    >
                      <Pencil aria-hidden="true" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`Delete ${spec.noun}: ${item.prompt}`}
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
        title={`Delete this ${spec.noun}?`}
        description="It will be removed from your collection and from review. This can't be undone."
        confirmLabel="Delete"
        pending={remove.isPending}
        onConfirm={() => void confirmDelete()}
      />
    </div>
  );
}
