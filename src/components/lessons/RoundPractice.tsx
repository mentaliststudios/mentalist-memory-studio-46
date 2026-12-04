import { AcronymPractice } from "@/components/lessons/AcronymPractice";
import { PhrasePractice } from "@/components/lessons/PhrasePractice";
import type { PracticeRound } from "@/config/lessons";

export const roundSummary = (round: PracticeRound) =>
  "items" in round ? round.items.join(", ") : round.letters.join(" · ");

/** Renders whichever kind of practice a round is. */
export function RoundPractice({
  round,
  onResult,
}: {
  round: PracticeRound;
  onResult?: (answer: string, complete: boolean) => void;
}) {
  return "items" in round ? (
    <AcronymPractice practice={round} {...(onResult ? { onResult } : {})} />
  ) : (
    <PhrasePractice practice={round} {...(onResult ? { onResult } : {})} />
  );
}
