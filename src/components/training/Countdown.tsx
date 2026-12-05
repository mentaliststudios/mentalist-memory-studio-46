/** Shrinking bar for timed study moments. Animates transform only. */
export function Countdown({ ms }: { ms: number }) {
  return (
    <div className="mx-auto h-1.5 w-full max-w-xs overflow-hidden rounded-full bg-border">
      <div
        className="animate-countdown h-full origin-left rounded-full bg-primary"
        style={{ animationDuration: `${ms}ms` }}
      />
    </div>
  );
}
