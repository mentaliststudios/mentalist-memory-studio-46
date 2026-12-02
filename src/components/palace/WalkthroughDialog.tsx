import { ArrowLeft, ArrowRight } from "lucide-react";
import { useState, type KeyboardEvent } from "react";

import { StudyProgress } from "@/components/palace/StudyProgress";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { StudyStep } from "@/lib/palace/study";

interface WalkthroughDialogProps {
  open: boolean;
  steps: StudyStep[];
  palaceName: string;
  onClose: () => void;
}

function Walkthrough({ steps, onClose }: { steps: StudyStep[]; onClose: () => void }) {
  const [index, setIndex] = useState(0);
  const step = steps[index];
  if (!step) return null;
  const isFirst = index === 0;
  const isLast = index === steps.length - 1;

  const go = (delta: number) =>
    setIndex((i) => Math.min(steps.length - 1, Math.max(0, i + delta)));

  function onKeyDown(event: KeyboardEvent) {
    if (event.key === "ArrowRight") go(1);
    if (event.key === "ArrowLeft") go(-1);
  }

  return (
    <div className="space-y-5" onKeyDown={onKeyDown}>
      <StudyProgress
        current={index + 1}
        total={steps.length}
        label={`Stop ${index + 1} of ${steps.length}`}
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
        </div>
        <ul className="space-y-3">
          {step.memories.map((memory) => (
            <li key={memory.id} className="space-y-2 rounded-xl bg-surface-2 p-4">
              <p className="text-lg font-bold text-foreground [overflow-wrap:anywhere]">
                {memory.title}
              </p>
              {memory.visualAssociation ? (
                <p className="text-[15px] leading-relaxed text-foreground [overflow-wrap:anywhere]">
                  <span className="font-bold text-primary">Picture: </span>
                  {memory.visualAssociation}
                </p>
              ) : null}
              {memory.mnemonic ? (
                <p className="text-[15px] leading-relaxed text-foreground [overflow-wrap:anywhere]">
                  <span className="font-bold text-primary">Trick: </span>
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
          <ArrowLeft aria-hidden="true" /> Back
        </Button>
        {isLast ? (
          <Button onClick={onClose}>Finish walk</Button>
        ) : (
          <Button onClick={() => go(1)}>
            Next stop <ArrowRight aria-hidden="true" />
          </Button>
        )}
      </div>
    </div>
  );
}

/** Memorize mode: step through the stops in order and look at what is placed at each. */
export function WalkthroughDialog({ open, steps, palaceName, onClose }: WalkthroughDialogProps) {
  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto rounded-2xl sm:max-w-xl">
        <DialogHeader>
          <DialogTitle className="text-xl font-extrabold">Walk through</DialogTitle>
          <DialogDescription>
            Walk {palaceName} in order. Picture each memory at its stop.
          </DialogDescription>
        </DialogHeader>
        {open ? <Walkthrough steps={steps} onClose={onClose} /> : null}
      </DialogContent>
    </Dialog>
  );
}
