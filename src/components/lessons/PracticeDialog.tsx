import { PracticeRounds } from "@/components/lessons/PracticeRounds";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { practices } from "@/config/practices";
import { techniques } from "@/config/techniques";

interface PracticeDialogProps {
  techniqueId: string | null;
  onClose: () => void;
}

/** Hosts a method's own practice (not every method sends you to the Memory Palace). */
export function PracticeDialog({ techniqueId, onClose }: PracticeDialogProps) {
  const practice = techniqueId ? practices[techniqueId] : undefined;
  const technique = techniques.find((t) => t.id === techniqueId);
  const open = practice?.kind === "rounds";

  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="max-h-[92dvh] overflow-y-auto rounded-2xl sm:max-w-xl">
        <DialogHeader>
          <DialogTitle className="text-xl font-extrabold">{technique?.name} practice</DialogTitle>
          <DialogDescription>Short rounds. Take your time.</DialogDescription>
        </DialogHeader>
        {practice?.kind === "rounds" ? (
          <PracticeRounds rounds={practice.rounds} noun={practice.noun} onClose={onClose} />
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
