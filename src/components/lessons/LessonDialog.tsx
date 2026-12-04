import { AssociationScene } from "@/components/lessons/AssociationScene";
import { AcronymsScene } from "@/components/lessons/AcronymsScene";
import { ChunkingScene } from "@/components/lessons/ChunkingScene";
import { FirstLetterScene } from "@/components/lessons/FirstLetterScene";
import { MnemonicsScene } from "@/components/lessons/MnemonicsScene";
import { NumberSystemScene } from "@/components/lessons/NumberSystemScene";
import { RecallScene } from "@/components/lessons/RecallScene";
import { LessonPlayer } from "@/components/lessons/LessonPlayer";
import { PalaceScene, type SceneProps } from "@/components/lessons/PalaceScene";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { lessons } from "@/config/lessons";
import { ArrowRight } from "lucide-react";
import { useState, type ComponentType } from "react";

import { Button } from "@/components/ui/button";

const scenes: Record<string, ComponentType<SceneProps>> = {
  "memory-palace": PalaceScene,
  "visual-association": AssociationScene,
  "active-recall": RecallScene,
  mnemonics: MnemonicsScene,
  acronyms: AcronymsScene,
  chunking: ChunkingScene,
  "number-systems": NumberSystemScene,
  "first-letter": FirstLetterScene,
};

interface LessonDialogProps {
  techniqueId: string | null;
  onClose: () => void;
  /** Set when the lesson opens as the intro to "Start method": adds a way to continue to the practice. */
  onContinue?: (dontShowAgain: boolean) => void;
}

export function LessonDialog({ techniqueId, onClose, onContinue }: LessonDialogProps) {
  const [dontShowAgain, setDontShowAgain] = useState(false);
  const lesson = techniqueId ? lessons[techniqueId] : undefined;
  const Scene = techniqueId ? scenes[techniqueId] : undefined;
  return (
    <Dialog open={lesson !== undefined} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[92dvh] overflow-y-auto rounded-2xl sm:max-w-xl">
        <DialogHeader>
          <DialogTitle className="text-xl font-extrabold">{lesson?.title} lesson</DialogTitle>
          <DialogDescription>
            A short, step-by-step lesson. Pause or move at your own pace.
          </DialogDescription>
        </DialogHeader>
        {lesson && Scene ? <LessonPlayer lesson={lesson} Scene={Scene} /> : null}
        {onContinue ? (
          <div className="flex flex-col gap-3 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between">
            <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold text-muted-foreground">
              <input
                type="checkbox"
                className="size-4 accent-[var(--primary)]"
                checked={dontShowAgain}
                onChange={(event) => setDontShowAgain(event.target.checked)}
              />
              Don’t show this tutorial again
            </label>
            <Button onClick={() => onContinue(dontShowAgain)}>
              Continue to practice <ArrowRight aria-hidden="true" />
            </Button>
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
