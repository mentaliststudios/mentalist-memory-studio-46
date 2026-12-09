import { ArrowLeft, ArrowRight } from "lucide-react";
import { useState, type KeyboardEvent } from "react";

import { MemoryImage } from "@/components/palace/MemoryImage";
import { StudyProgress } from "@/components/palace/StudyProgress";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useI18n } from "@/lib/i18n/preferences";
import type { StudyStep } from "@/lib/palace/study";

interface WalkthroughDialogProps {
  open: boolean;
  steps: StudyStep[];
  palaceName: string;
  onClose: () => void;
}

function Walkthrough({ steps, onClose }: { steps: StudyStep[]; onClose: () => void }) {
  const { t } = useI18n();
  const [index, setIndex] = useState(0);
  const step = steps[index];
  if (!step) return null;
  const isFirst = index === 0;
  const isLast = index === steps.length - 1;

  const go = (delta: number) => setIndex((i) => Math.min(steps.length - 1, Math.max(0, i + delta)));

  function onKeyDown(event: KeyboardEvent) {
    if (event.key === "ArrowRight") go(1);
    if (event.key === "ArrowLeft") go(-1);
  }

  return (
    <div className="space-y-5" onKeyDown={onKeyDown}>
      <StudyProgress
        current={index + 1}
        total={steps.length}
        label={t("pal.w.stop", { n: index + 1, total: steps.length })}
      />
      <div aria-live="polite" className="space-y-4">
        <div>
          <p className="text-[13px] font-bold text-primary [overflow-wrap:anywhere]">
            {step.room.name}
          </p>
          <h3 className="text-2xl font-extrabold text-foreground [overflow-wrap:anywhere]">
            {step.stop.name}
          </h3>
          {step.stop.description ? (
            <p className="mt-1 text-sm text-muted-foreground [overflow-wrap:anywhere]">
              {step.stop.description}
            </p>
          ) : null}
          {step.stop.imagePath ? (
            <MemoryImage
              path={step.stop.imagePath}
              alt={t("pal.sf.photoAlt", { name: step.stop.name })}
              className="mt-3 max-h-56 w-full"
            />
          ) : null}
        </div>
        <ul className="space-y-3">
          {step.memories.map((memory) => (
            <li key={memory.id} className="space-y-2 rounded-xl bg-surface-2 p-4">
              <p className="text-lg font-bold text-foreground [overflow-wrap:anywhere]">
                {memory.title}
              </p>
              {memory.imagePath ? (
                <MemoryImage
                  path={memory.imagePath}
                  alt={memory.visualAssociation ?? memory.title}
                  className="max-h-56 w-full"
                />
              ) : null}
              {memory.visualAssociation ? (
                <p className="text-[15px] leading-relaxed text-foreground [overflow-wrap:anywhere]">
                  <span className="font-bold text-primary">{t("pal.w.picture")} </span>
                  {memory.visualAssociation}
                </p>
              ) : null}
              {memory.mnemonic ? (
                <p className="text-[15px] leading-relaxed text-foreground [overflow-wrap:anywhere]">
                  <span className="font-bold text-primary">{t("pal.w.trick")} </span>
                  {memory.mnemonic}
                </p>
              ) : null}
              {memory.sourceText ? (
                <p className="text-sm leading-relaxed whitespace-pre-line text-muted-foreground [overflow-wrap:anywhere]">
                  {memory.sourceText}
                </p>
              ) : null}
            </li>
          ))}
        </ul>
      </div>
      <div className="flex items-center justify-between gap-2">
        <Button variant="ghost" onClick={() => go(-1)} disabled={isFirst}>
          <ArrowLeft aria-hidden="true" /> {t("pal.w.back")}
        </Button>
        {isLast ? (
          <Button onClick={onClose}>{t("pal.w.finish")}</Button>
        ) : (
          <Button onClick={() => go(1)}>
            {t("pal.w.next")} <ArrowRight aria-hidden="true" />
          </Button>
        )}
      </div>
    </div>
  );
}

/** Memorize mode: step through the stops in order and look at what is placed at each. */
export function WalkthroughDialog({ open, steps, palaceName, onClose }: WalkthroughDialogProps) {
  const { t } = useI18n();
  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto rounded-2xl sm:max-w-xl">
        <DialogHeader>
          <DialogTitle className="text-xl font-extrabold">{t("pal.d.walk")}</DialogTitle>
          <DialogDescription>{t("pal.w.desc", { name: palaceName })}</DialogDescription>
        </DialogHeader>
        {open ? <Walkthrough steps={steps} onClose={onClose} /> : null}
      </DialogContent>
    </Dialog>
  );
}
