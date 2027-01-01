import type { Rarity } from "./chests";
import type { Wallet } from "./coins";

/** Prizes for inviting: a chest at each number of invited friends who practiced at least once. */
export const INVITE_TIERS: readonly { n: number; rarity: Rarity }[] = [
  { n: 1, rarity: "rare" },
  { n: 3, rarity: "epic" },
  { n: 5, rarity: "epic" },
  { n: 10, rarity: "legendary" },
];

export const inviteGrantId = (n: number) => `chest:invite:${n}`;
/** A small welcome chest for the person who joined through an invite. */
export const INVITE_WELCOME_GRANT = "chest:invite:welcome";

export type InviteTierState = "locked" | "ready" | "claimed";

export function inviteTierState(n: number, active: number, w: Wallet): InviteTierState {
  if (w.grantsTaken.includes(inviteGrantId(n))) return "claimed";
  return active >= n ? "ready" : "locked";
}

/** The next tier not reached yet, or null when all are. */
export function nextInviteTier(active: number) {
  return INVITE_TIERS.find((tier) => active < tier.n) ?? null;
}
