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
  "banner-friends",
  "banner-club",
  "banner-records",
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
  "league-bronze",
  "league-silver",
  "league-gold",
  "league-platinum",
  "league-sapphire",
  "league-ruby",
  "league-emerald",
  "league-diamond",
  "frame-ember",
  "frame-gold",
  "frame-neon",
  "frame-royal",
  "icon-coin",
  "icon-xp",
  "icon-streak-1",
  "icon-streak-2",
  "icon-streak-3",
  "icon-freeze",
  "icon-boost",
  "icon-gift",
  "icon-crown",
  "hero-palace",
  "fx-sparkles",
  "fx-confetti",
  "divider-neon",
  "banner-friends",
  "banner-club",
  "banner-records",
  "chest-epic-closed",
  "chest-epic-open",
  "empty-friends",
  "empty-club",
  "empty-sessions",
  "empty-records",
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

/** Where each frame ring sits around the avatar, in percent of the avatar size (measured on the PNGs). */
export const FRAME_FIT: Readonly<Partial<Record<ArtName, { w: number; l: number; t: number }>>> = {
  "frame-ember": { w: 193.9, l: -50, t: -32.6 },
  "frame-gold": { w: 187.5, l: -43.8, t: -30.2 },
  "frame-neon": { w: 184.2, l: -42.8, t: -26.3 },
  "frame-royal": { w: 196.9, l: -48.1, t: -34.2 },
};

/** The flame grows with the streak: orange under a week, red up to a month, then purple. */
export function streakArt(days: number): ArtName {
  return days >= 30 ? "icon-streak-3" : days >= 7 ? "icon-streak-2" : "icon-streak-1";
}

/** Large or wide pieces are WebP (much smaller, keeps transparency); the small icons stay PNG. */
const WEBP_ART: ReadonlySet<ArtName> = new Set<ArtName>([
  "hero-palace",
  "fx-sparkles",
  "fx-confetti",
  "divider-neon",
  "banner-friends",
  "banner-club",
  "banner-records",
  "chest-epic-closed",
  "chest-epic-open",
  "empty-friends",
  "empty-club",
  "empty-sessions",
  "empty-records",
]);

export function artFile(name: ArtName): string {
  return `${name}.${WEBP_ART.has(name) ? "webp" : "png"}`;
}

export function artUrl(name: ArtName): string {
  return `/art/${artFile(name)}`;
}

/**
 * Section banners: the picture's width/height ratio and where the dark nameplate sits, in percent
 * of the picture (measured on the files). The real title is drawn on that plate as text.
 */
export const BANNER_FIT: Readonly<
  Partial<Record<ArtName, { ar: number; l: number; t: number; w: number; h: number }>>
> = {
  "banner-friends": { ar: 1.445, l: 26.2, t: 56.3, w: 58.5, h: 25.2 },
  "banner-club": { ar: 1.392, l: 22.3, t: 56.3, w: 65.6, h: 25.2 },
  "banner-records": { ar: 1.457, l: 22.2, t: 56.6, w: 68, h: 25.3 },
};
