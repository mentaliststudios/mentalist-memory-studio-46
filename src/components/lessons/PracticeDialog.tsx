import { AssociationPractice } from "@/components/lessons/AssociationPractice";
import { ChunkingPractice } from "@/components/lessons/ChunkingPractice";
import { MajorSystemPractice } from "@/components/lessons/MajorSystemPractice";
import { PracticeRounds } from "@/components/lessons/PracticeRounds";
import { RecallPractice } from "@/components/lessons/RecallPractice";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { ComponentType } from "react";

import { practices } from "@/config/practices";
import { techniques } from "@/config/techniques";
import { practiceText, techniqueText } from "@/lib/i18n/content";
import { useI18n } from "@/lib/i18n/preferences";

/** Bespoke practices, by technique id. */
const customPractices: Record<string, ComponentType<{ onClose: () => void }>> = {
  "visual-association": AssociationPractice,
  "active-recall": RecallPractice,
  chunking: ChunkingPractice,
  "number-systems": MajorSystemPractice,
};

interface PracticeDialogProps {
  techniqueId: string | null;
  onClose: () => void;
}

/** Hosts a method's own practice (not every method sends you to the Memory Palace). */
export function PracticeDialog({ techniqueId, onClose }: PracticeDialogProps) {
  const { t, tt } = useI18n();
  const rawPractice = techniqueId ? practices[techniqueId] : undefined;
  const practice =
    rawPractice && techniqueId ? practiceText(tt, techniqueId, rawPractice) : undefined;
  const technique = techniques.find((x) => x.id === techniqueId);
  const Custom = techniqueId ? customPractices[techniqueId] : undefined;
  const open = practice?.kind === "rounds" || (practice?.kind === "custom" && Custom !== undefined);

  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="max-h-[92dvh] overflow-y-auto rounded-2xl sm:max-w-xl">
        <DialogHeader>
          <DialogTitle className="text-xl font-extrabold">
            {technique ? t("prac.dialogTitle", { name: techniqueText(tt, technique).name }) : ""}
          </DialogTitle>
          <DialogDescription>{t("prac.dialogText")}</DialogDescription>
        </DialogHeader>
        {practice?.kind === "rounds" ? (
          <PracticeRounds rounds={practice.rounds} noun={practice.noun} onClose={onClose} />
        ) : null}
        {practice?.kind === "custom" && Custom ? <Custom onClose={onClose} /> : null}
      </DialogContent>
    </Dialog>
  );
}
