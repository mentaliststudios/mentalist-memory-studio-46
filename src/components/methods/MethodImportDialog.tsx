import { useMemo, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import type { MethodSpace } from "@/config/methodSpaces";
import { METHOD_ITEMS_LIMIT, useImportMethodItems } from "@/lib/data/methodItems";
import { useI18n } from "@/lib/i18n/preferences";
import { parseImport } from "@/lib/methods/transfer";

interface Props {
  userId: string;
  techniqueId: string;
  spec: MethodSpace;
  open: boolean;
  /** How many are already saved, to respect the per-method limit. */
  savedCount: number;
  onClose: () => void;
}

/** Paste lines like "prompt | answer | notes" to save many at once. */
export function MethodImportDialog({
  userId,
  techniqueId,
  spec,
  open,
  savedCount,
  onClose,
}: Props) {
  const { t } = useI18n();
  const [text, setText] = useState("");
  const save = useImportMethodItems(userId, techniqueId);
  const preview = useMemo(() => parseImport(text), [text]);
  const room = Math.max(0, METHOD_ITEMS_LIMIT - savedCount);
  const toSave = preview.valid.slice(0, room);
  const overLimit = preview.valid.length > room;

  const close = () => {
    if (save.isPending) return;
    setText("");
    onClose();
  };

  const run = async () => {
    if (toSave.length === 0) return;
    try {
      await save.mutateAsync(toSave);
      toast.success(t("mw.i.done", { count: toSave.length }));
      setText("");
      onClose();
    } catch {
      toast.error(t("mw.i.error"));
    }
  };

  return (
    <Dialog open={open} onOpenChange={(next) => !next && close()}>
      <DialogContent className="max-h-[92dvh] overflow-y-auto rounded-2xl sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-xl font-extrabold">
            {t("mw.i.title", { plural: spec.plural })}
          </DialogTitle>
          <DialogDescription>
            {t("mw.i.text")} <span className="font-bold text-foreground">{t("mw.i.format")}</span>
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-2">
          <label htmlFor="method-import" className="text-sm font-bold text-foreground">
            {t("mw.i.label")}
          </label>
          <Textarea
            id="method-import"
            value={text}
            onChange={(event) => setText(event.target.value)}
            rows={8}
            disabled={save.isPending}
            className="rounded-xl border-2 border-border bg-card px-4 py-3"
          />
          <p aria-live="polite" className="min-h-5 text-[13px] font-semibold text-muted-foreground">
            {text.trim()
              ? t("mw.i.preview", { valid: toSave.length, skipped: preview.skipped })
              : ""}
            {overLimit ? ` ${t("mw.i.limit", { max: METHOD_ITEMS_LIMIT })}` : ""}
          </p>
        </div>
        <DialogFooter className="gap-2 sm:gap-2">
          <Button variant="outline" onClick={close} disabled={save.isPending}>
            {t("common.cancel")}
          </Button>
          <Button onClick={() => void run()} disabled={toSave.length === 0 || save.isPending}>
            {save.isPending ? t("common.saving") : t("mw.i.run", { count: toSave.length })}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
