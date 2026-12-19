import { OrderGame } from "@/components/training/OrderGame";
import type { TrainingLevel, TrainingResult } from "@/lib/training/exercises";

/** Order Up, backwards: study the words, then tap them from the last one to the first. */
export function ReverseGame(props: {
  level: TrainingLevel;
  tier?: number;
  onFinish: (result: TrainingResult) => void;
}) {
  return <OrderGame {...props} reverse />;
}
