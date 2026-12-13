import { describe, expect, it } from "vitest";

import { RANK_FROM_LEVEL, rankForLevel } from "@/lib/achievements";
import { checkAddFriend, classifyFriendships } from "@/lib/data/friendsLogic";
import { standingOf } from "@/lib/data/leaderboardMath";

describe("leaderboard standing", () => {
  const rows = [
    { userId: "a", nickname: "Ana", score: 180 },
    { userId: "c", nickname: "Cy", score: 180 },
    { userId: "b", nickname: "Bob", score: 150 },
  ];

  it("tells the place and the points needed to pass the next person", () => {
    expect(standingOf(rows, "b")).toEqual({
      position: 3,
      toPass: { points: 31, nickname: "Cy" },
    });
    expect(standingOf(rows, "a")).toEqual({ position: 1, toPass: null });
    expect(standingOf(rows, "zzz")).toEqual({ position: null, toPass: null });
  });
});

describe("friendships", () => {
  const rows = [
    { requesterId: "me", addresseeId: "a", status: "accepted" as const },
    { requesterId: "b", addresseeId: "me", status: "accepted" as const },
    { requesterId: "c", addresseeId: "me", status: "pending" as const },
    { requesterId: "me", addresseeId: "d", status: "pending" as const },
    { requesterId: "x", addresseeId: "y", status: "accepted" as const },
  ];

  it("sorts rows into friends, incoming and outgoing for me only", () => {
    expect(classifyFriendships(rows, "me")).toEqual({
      friends: ["a", "b"],
      incoming: ["c"],
      outgoing: ["d"],
    });
  });

  it("only allows a new request to someone found, not me, not already linked", () => {
    const lists = classifyFriendships(rows, "me");
    expect(checkAddFriend("me", null, lists)).toBe("not-found");
    expect(checkAddFriend("me", "me", lists)).toBe("self");
    expect(checkAddFriend("me", "a", lists)).toBe("already");
    expect(checkAddFriend("me", "c", lists)).toBe("already");
    expect(checkAddFriend("me", "d", lists)).toBe("already");
    expect(checkAddFriend("me", "new", lists)).toBe("ok");
  });
});

describe("rank titles", () => {
  it("unlocks each title at its level and never goes backwards", () => {
    expect(rankForLevel(1)).toBe(0);
    expect(rankForLevel(2)).toBe(1);
    expect(rankForLevel(4)).toBe(2);
    expect(rankForLevel(5)).toBe(3);
    expect(rankForLevel(40)).toBe(RANK_FROM_LEVEL.length - 1);
    expect(rankForLevel(999)).toBe(RANK_FROM_LEVEL.length - 1);
    for (let l = 2; l < 60; l++)
      expect(rankForLevel(l)).toBeGreaterThanOrEqual(rankForLevel(l - 1));
  });
});
