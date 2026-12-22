import { describe, expect, it } from "vitest";

import { CLUB_NAME_PATTERN, clubErrorCode, clubGoal } from "@/lib/data/clubs";

describe("clubs", () => {
  it("sets the goal from the member count", () => {
    expect(clubGoal(1)).toBe(100);
    expect(clubGoal(30)).toBe(3000);
  });
  it("reads the reason code the database raised", () => {
    expect(clubErrorCode({ message: "club_full" })).toBe("club_full");
    expect(clubErrorCode({ message: "boom" })).toBeNull();
    expect(clubErrorCode(null)).toBeNull();
  });
  it("accepts only the club names the database accepts", () => {
    expect(CLUB_NAME_PATTERN.test("Night Owls")).toBe(true);
    expect(CLUB_NAME_PATTERN.test("ab")).toBe(false);
    expect(CLUB_NAME_PATTERN.test("bad<name>")).toBe(false);
  });
});
