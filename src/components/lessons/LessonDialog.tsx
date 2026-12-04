import { AssociationScene } from "@/components/lessons/AssociationScene";
import { MnemonicsScene } from "@/components/lessons/MnemonicsScene";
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
import type { ComponentType } from "react";

const scenes: Record<string, ComponentType<SceneProps>> = {
  "memory-palace": PalaceScene,
  "visual-association": AssociationScene,
  "active-recall": RecallScene,
  mnemonics: MnemonicsScene,
};

interface LessonDialogProps {
  techniqueId: string | null;
  onClose: () => void;
}

export function LessonDialog({ techniqueId, onClose }: LessonDialogProps) {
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
      </DialogContent>
    </Dialog>
  );
}
