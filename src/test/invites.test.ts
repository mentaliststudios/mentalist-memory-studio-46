import { describe, expect, it } from "vitest";

import { inviteLink, parseInviteCode } from "@/lib/data/invites";
import { EMPTY_WALLET } from "@/lib/goals/coins";
import { INVITE_TIERS, inviteGrantId, inviteTierState, nextInviteTier } from "@/lib/goals/invites";

describe("invite codes", () => {
  it("accepts 8 hex characters in any case and normalises them", () => {
    expect(parseInviteCode(" ab12cd34 ")).toBe("AB12CD34");
  });
  it("rejects anything else", () => {
    for (const bad of [null, undefined, "", "ABC", "AB12CD3G", "AB12CD345", "<script>"]) {
      expect(parseInviteCode(bad as string | null)).toBeNull();
    }
  });
  it("builds the sign-up link", () => {
    expect(inviteLink("AB12CD34", "https://app.test")).toBe("https://app.test/signup?ref=AB12CD34");
  });
});

describe("invite prizes", () => {
  it("unlocks tiers by friends who practiced", () => {
    expect(inviteTierState(1, 0, EMPTY_WALLET)).toBe("locked");
    expect(inviteTierState(1, 1, EMPTY_WALLET)).toBe("ready");
    expect(inviteTierState(3, 2, EMPTY_WALLET)).toBe("locked");
  });
  it("shows a tier as claimed once its grant id was taken", () => {
    const w = { ...EMPTY_WALLET, grantsTaken: [inviteGrantId(1)] };
    expect(inviteTierState(1, 5, w)).toBe("claimed");
  });
  it("finds the next tier, and none after the last", () => {
    expect(nextInviteTier(0)?.n).toBe(1);
    expect(nextInviteTier(4)?.n).toBe(5);
    expect(nextInviteTier(INVITE_TIERS[INVITE_TIERS.length - 1].n)).toBeNull();
  });
});
