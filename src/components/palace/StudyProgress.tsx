interface StudyProgressProps {
  current: number;
  total: number;
  label: string;
}

/** Thin progress bar. Moves with transform, not width, so it stays smooth on phones. */
export function StudyProgress({ current, total, label }: StudyProgressProps) {
  const ratio = total ? Math.min(1, current / total) : 0;
  return (
    <div>
      <p className="mb-1.5 text-[13px] font-bold text-muted-foreground">{label}</p>
      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={current}
        aria-label={label}
        className="h-1.5 overflow-hidden rounded-full bg-surface-2"
      >
        <div
          className="h-full origin-left rounded-full bg-primary transition-transform duration-200 ease-out"
          style={{ transform: `scaleX(${ratio})` }}
        />
      </div>
    </div>
  );
}
