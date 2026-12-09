import { ArrowLeft, ArrowRight, Eye } from "lucide-react";
import { useRef, useState, type KeyboardEvent, type TouchEvent } from "react";

import { MemoryImage } from "@/components/palace/MemoryImage";
import { WalkTrail } from "@/components/palace/WalkTrail";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useI18n } from "@/lib/i18n/preferences";
import type { StudyStep } from "@/lib/palace/study";
import { cn } from "@/lib/utils";

interface WalkthroughDialogProps {
  open: boolean;
  steps: StudyStep[];
  palaceName: string;
  onClose: () => void;
}

function Walkthrough({ steps, onClose }: { steps: StudyStep[]; onClose: () => void }) {
  const { t } = useI18n();
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState<"next" | "prev">("next");
  // Challenge mode hides what is placed at a stop until you tap, so you try to recall it first.
  const [challenge, setChallenge] = useState(false);
  const [revealed, setRevealed] = useState<Set<number>>(new Set());
  const touchX = useRef<number | null>(null);
  const step = steps[index];
  if (!step) return null;
  const isFirst = index === 0;
  const isLast = index === steps.length - 1;

  const jump = (to: number) => {
    const target = Math.min(steps.length - 1, Math.max(0, to));
    if (target === index) return;
    setDirection(target > index ? "next" : "prev");
    setIndex(target);
  };
  const go = (delta: number) => jump(index + delta);

  function onKeyDown(event: KeyboardEvent) {
    if (event.target instanceof HTMLElement && event.target.closest("[role=switch]")) return;
    if (event.key === "ArrowRight") go(1);
    if (event.key === "ArrowLeft") go(-1);
    if (event.key === "Home") jump(0);
    if (event.key === "End") jump(steps.length - 1);
  }

  // On a phone, a swipe moves between stops as well.
  const onTouchStart = (event: TouchEvent) => {
    // A sideways drag on the trail is for scrolling the trail, not for changing stop.
    if (event.target instanceof HTMLElement && event.target.closest("nav")) return;
    touchX.current = event.touches[0]?.clientX ?? null;
  };
  const onTouchEnd = (event: TouchEvent) => {
    const start = touchX.current;
    touchX.current = null;
    const end = event.changedTouches[0]?.clientX;
    if (start === null || end === undefined) return;
    if (end - start < -60) go(1);
    if (end - start > 60) go(-1);
  };

  const showMemories = !challenge || revealed.has(index);

  return (
    <div
      className="space-y-4"
      onKeyDown={onKeyDown}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      <div>
        <p className="text-[13px] font-bold text-muted-foreground">
          {t("pal.w.stop", { n: index + 1, total: steps.length })}
        </p>
        <WalkTrail names={steps.map((s) => s.stop.name)} current={index} onSelect={jump} />
      </div>
      <label className="flex items-center justify-between gap-3 rounded-xl bg-surface-2 px-4 py-3">
        <span className="min-w-0">
          <span className="block text-sm font-bold text-foreground">{t("pal.w.challenge")}</span>
          <span className="block text-[13px] text-muted-foreground">
            {t("pal.w.challengeHint")}
          </span>
        </span>
        <Switch checked={challenge} onCheckedChange={setChallenge} />
      </label>
      <p className="sr-only" aria-live="polite">
        {t("pal.w.stop", { n: index + 1, total: steps.length })}: {step.stop.name}
      </p>
      <div
        key={index}
        className={cn(
          "space-y-4",
          direction === "next" ? "animate-walk-next" : "animate-walk-prev",
        )}
      >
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
        {!showMemories ? (
          <div className="space-y-3 rounded-xl border-2 border-dashed border-border p-4 text-center">
            <p className="text-[15px] font-semibold text-foreground">{t("pal.w.recallPrompt")}</p>
            <Button variant="soft" onClick={() => setRevealed((prev) => new Set(prev).add(index))}>
              <Eye aria-hidden="true" /> {t("pal.w.reveal")}
            </Button>
          </div>
        ) : null}
        <ul className={cn("space-y-3", !showMemories && "hidden")}>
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
