/**
 * Premium art slots. Each name is a PNG in `public/art/<name>.png`.
 * A slot is used only when its name is listed in READY_ART; until then the app keeps drawing the
 * built-in icon, so adding an image is one file plus one line here and nothing breaks without it.
 */
export const ART_NAMES = [
  "chest-common-closed",
  "chest-common-open",
  "chest-rare-closed",
  "chest-rare-open",
  "chest-epic-closed",
  "chest-epic-open",
  "chest-legendary-closed",
  "chest-legendary-open",
  "league-bronze",
  "league-silver",
  "league-gold",
  "league-platinum",
  "league-sapphire",
  "league-ruby",
  "league-emerald",
  "league-diamond",
  "nox-happy",
  "nox-cheer",
  "nox-think",
  "nox-sleep",
  "nox-wave",
  "nox-surprised",
  "icon-coin",
  "icon-xp",
  "icon-streak-1",
  "icon-streak-2",
  "icon-streak-3",
  "icon-freeze",
  "icon-boost",
  "icon-gift",
  "icon-crown",
  "frame-ember",
  "frame-gold",
  "frame-neon",
  "frame-royal",
  "empty-friends",
  "empty-club",
  "empty-sessions",
  "empty-records",
  "medal-bronze",
  "medal-silver",
  "medal-gold",
  "medal-legendary",
  "hero-palace",
  "fx-sparkles",
  "fx-confetti",
  "divider-neon",
  "corner-ornament",
] as const;

export type ArtName = (typeof ART_NAMES)[number];

/** Files that already exist in public/art. Add a name here when its PNG is added. */
export const READY_ART: ReadonlySet<ArtName> = new Set<ArtName>([
  "chest-common-closed",
  "chest-common-open",
  "chest-rare-closed",
  "chest-rare-open",
  "chest-legendary-closed",
  "chest-legendary-open",
  "nox-happy",
  "nox-cheer",
  "nox-think",
  "nox-sleep",
  "nox-wave",
  "nox-surprised",
]);

export function hasArt(name: ArtName): boolean {
  return READY_ART.has(name);
}

/** Avatar frames that have a drawn ring; the other frames keep the plain coloured ring. */
export const FRAME_ART: Readonly<Record<string, ArtName>> = {
  streak7: "frame-ember",
  streak30: "frame-gold",
  streak100: "frame-neon",
  streak365: "frame-royal",
};

export function artUrl(name: ArtName): string {
  return `/art/${name}.png`;
}
