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
import { METHOD_ITEMS_LIMIT, useImportMethodItems } from "@/lib/data/methodItems";
import { useI18n } from "@/lib/i18n/preferences";
import { generateCards } from "@/lib/methods/generate";

interface Props {
  userId: string;
  techniqueId: string;
  open: boolean;
  savedCount: number;
  onClose: () => void;
}

/** Paste notes, see the cards that would be made, save the ones you want. */
export function GenerateCardsDialog({ userId, techniqueId, open, savedCount, onClose }: Props) {
  const { t } = useI18n();
  const [text, setText] = useState("");
  const [skipped, setSkipped] = useState<Set<number>>(new Set());
  const save = useImportMethodItems(userId, techniqueId);
  const cards = useMemo(() => generateCards(text), [text]);
  const room = Math.max(0, METHOD_ITEMS_LIMIT - savedCount);
  const chosen = cards.filter((_, i) => !skipped.has(i)).slice(0, room);

  const close = () => {
    if (save.isPending) return;
    setText("");
    setSkipped(new Set());
    onClose();
  };

  const run = async () => {
    if (chosen.length === 0) return;
    try {
      await save.mutateAsync(chosen);
      toast.success(t("mw.i.done", { count: chosen.length }));
      setText("");
      setSkipped(new Set());
      onClose();
    } catch {
      toast.error(t("mw.i.error"));
    }
  };

  const toggle = (i: number) =>
    setSkipped((prev) => {
      const next = new Set(prev);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });

  return (
    <Dialog open={open} onOpenChange={(next) => !next && close()}>
      <DialogContent className="max-h-[92dvh] overflow-y-auto rounded-2xl sm:max-w-xl">
        <DialogHeader>
          <DialogTitle className="text-xl font-extrabold">{t("fc.gen.title")}</DialogTitle>
          <DialogDescription>{t("fc.gen.text")}</DialogDescription>
        </DialogHeader>
        <div className="space-y-2">
          <label htmlFor="fc-gen" className="text-sm font-bold text-foreground">
            {t("fc.gen.label")}
          </label>
          <Textarea
            id="fc-gen"
            value={text}
            onChange={(event) => {
              setText(event.target.value);
              setSkipped(new Set());
            }}
            rows={6}
            maxLength={20000}
            disabled={save.isPending}
            className="rounded-xl border-2 border-border bg-card px-4 py-3"
          />
        </div>
        {cards.length > 0 ? (
          <ul className="max-h-60 space-y-2 overflow-y-auto" aria-label={t("fc.gen.preview")}>
            {cards.map((card, i) => (
              <li key={card.prompt}>
                <label className="flex cursor-pointer items-start gap-3 rounded-xl border-2 border-border bg-card p-3 text-sm has-[:checked]:border-primary">
                  <input
                    type="checkbox"
                    checked={!skipped.has(i)}
                    onChange={() => toggle(i)}
                    className="mt-1 size-4 accent-[var(--primary)]"
                  />
                  <span>
                    <span className="block font-bold text-foreground">{card.prompt}</span>
                    <span className="block text-muted-foreground">{card.answer}</span>
                  </span>
                </label>
              </li>
            ))}
          </ul>
        ) : text.trim() ? (
          <p className="text-sm text-muted-foreground">{t("fc.gen.none")}</p>
        ) : null}
        <DialogFooter className="gap-2 sm:gap-2">
          <Button variant="outline" onClick={close} disabled={save.isPending}>
            {t("common.cancel")}
          </Button>
          <Button onClick={() => void run()} disabled={chosen.length === 0 || save.isPending}>
            {save.isPending ? t("common.saving") : t("mw.i.run", { count: chosen.length })}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
