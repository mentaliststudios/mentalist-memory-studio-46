import { ArtImage } from "@/components/common/ArtImage";
import type { ArtName } from "@/lib/art";
import type { MascotMood } from "@/lib/mascot";
import { cn } from "@/lib/utils";

/**
 * Nox: a small glowing mind-orb with a curious eye. Original character, drawn in the app's neon red.
 * Decorative: whatever it says is always written in text next to it.
 */
export function Mascot({ mood = "happy", className }: { mood?: MascotMood; className?: string }) {
  const art: ArtName = `nox-${mood}`;
  return (
    <ArtImage
      name={art}
      className={cn("shrink-0 object-contain", className)}
      fallback={<MascotSvg mood={mood} className={className} />}
    />
  );
}

function MascotSvg({ mood, className }: { mood: MascotMood; className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={cn("shrink-0", className)} aria-hidden="true">
      <circle cx="32" cy="34" r="24" className="fill-primary/20 animate-glow-pulse" />
      <path
        d="M32 12c-9 0-16 6-16 14 0 3 1 5 2 7-2 2-3 4-3 7 0 6 6 10 12 10 2 3 4 4 5 4s3-1 5-4c6 0 12-4 12-10 0-3-1-5-3-7 1-2 2-4 2-7 0-8-7-14-16-14z"
        className="fill-primary"
      />
      <path
        d="M32 14v36M24 22c3 1 5 3 5 6M40 22c-3 1-5 3-5 6M23 38c3 0 5 2 6 4M41 38c-3 0-5 2-6 4"
        fill="none"
        strokeWidth="1.5"
        strokeLinecap="round"
        className="stroke-black/25"
      />
      <ellipse cx="25" cy="31" rx="5" ry={mood === "think" ? 4 : 5.5} className="fill-white" />
      <ellipse cx="39" cy="31" rx="5" ry={mood === "think" ? 4 : 5.5} className="fill-white" />
      <circle cx={mood === "think" ? 27 : 25.5} cy="31.5" r="2.4" className="fill-black" />
      <circle cx={mood === "think" ? 41 : 39.5} cy="31.5" r="2.4" className="fill-black" />
      {mood === "cheer" ? (
        <path
          d="M26 41q6 6 12 0"
          fill="none"
          strokeWidth="2"
          strokeLinecap="round"
          className="stroke-black/70"
        />
      ) : (
        <path
          d="M28 42q4 3 8 0"
          fill="none"
          strokeWidth="2"
          strokeLinecap="round"
          className="stroke-black/70"
        />
      )}
      {mood === "cheer" ? (
        <>
          <circle cx="10" cy="14" r="2" className="fill-primary animate-twinkle" />
          <circle cx="54" cy="12" r="2.4" className="fill-primary animate-twinkle" />
        </>
      ) : null}
    </svg>
  );
}
