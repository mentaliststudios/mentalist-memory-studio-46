import { useId, useState } from "react";

import { EmptyState } from "@/components/common/EmptyState";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import type { MethodSpace } from "@/config/methodSpaces";
import type { MethodItem } from "@/lib/data/methodItems";
import { useI18n } from "@/lib/i18n/preferences";
import { shuffle } from "@/lib/lessons/text";

const SIZES = [5, 10, 20, 0] as const;

const selectClass =
  "h-11 w-full rounded-xl border-2 border-border bg-card px-3 text-base text-foreground transition-colors hover:border-border-strong focus-visible:border-primary focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/15";

export interface ReviewPlan {
  deck: MethodItem[];
  reverse: boolean;
}

interface Props {
  spec: MethodSpace;
  due: MethodItem[];
  all: MethodItem[];
  icon: React.ComponentProps<typeof EmptyState>["icon"];
  onStart: (plan: ReviewPlan) => void;
}

/** Choose what to review: which items, in what order, in which direction and how many. */
export function ReviewSetup({ spec, due, all, icon, onStart }: Props) {
  const { t, tp } = useI18n();
  const ids = { shuffle: useId(), reverse: useId(), all: useId(), size: useId() };
  const nothingDue = due.length === 0;
  const [mix, setMix] = useState(true);
  const [reverse, setReverse] = useState(false);
  const [includeAll, setIncludeAll] = useState(false);
  const [size, setSize] = useState<number>(0);

  const pool = nothingDue || includeAll ? all : due;
  const count = size === 0 ? pool.length : Math.min(size, pool.length);

  const start = () => {
    const ordered = mix ? shuffle(pool) : pool;
    onStart({ deck: size === 0 ? ordered : ordered.slice(0, size), reverse });
  };

  return (
    <div className="space-y-4">
      <EmptyState
        icon={icon}
        title={
          nothingDue
            ? t("mw.caughtUp")
            : tp("mw.dueTitle", due.length, { noun: spec.noun, plural: spec.plural })
        }
        description={nothingDue ? t("mw.caughtUpText") : t("mw.dueText")}
      />
      <fieldset className="panel space-y-4 p-5">
        <legend className="sr-only">{t("mw.s.options")}</legend>
        <h3 className="text-base font-extrabold text-foreground">{t("mw.s.options")}</h3>
        {(
          [
            [ids.shuffle, mix, setMix, "mw.s.shuffle", false],
            [ids.reverse, reverse, setReverse, "mw.s.reverse", false],
            [ids.all, nothingDue || includeAll, setIncludeAll, "mw.s.all", nothingDue],
          ] as const
        ).map(([id, checked, set, label, disabled]) => (
          <div key={id} className="flex items-start gap-3">
            <Checkbox
              id={id}
              checked={checked}
              disabled={disabled}
              onCheckedChange={(next) => set(next === true)}
              className="mt-0.5"
            />
            <label htmlFor={id} className="text-sm font-semibold text-foreground">
              {t(label)}
            </label>
          </div>
        ))}
        <div className="space-y-1.5">
          <label htmlFor={ids.size} className="text-sm font-bold text-foreground">
            {t("mw.s.size")}
          </label>
          <select
            id={ids.size}
            className={selectClass}
            value={size}
            onChange={(event) => setSize(Number(event.target.value))}
          >
            {SIZES.map((n) => (
              <option key={n} value={n}>
                {n === 0 ? t("mw.s.sizeAll") : n}
              </option>
            ))}
          </select>
        </div>
        <Button className="w-full" disabled={count === 0} onClick={start}>
          {t("mw.s.start", { count })}
        </Button>
      </fieldset>
    </div>
  );
}
