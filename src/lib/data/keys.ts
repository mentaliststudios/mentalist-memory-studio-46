/** Query keys for user-owned data. Every key starts with its resource and the owner's id. */
export const queryKeys = {
  profile: (userId: string) => ["profile", userId] as const,
  palaces: (userId: string) => ["palaces", userId] as const,
  palace: (userId: string, palaceId: string) => ["palace", userId, palaceId] as const,
  activity: (userId: string) => ["activity", userId] as const,
  methodItems: (userId: string, techniqueId: string) =>
    ["method-items", userId, techniqueId] as const,
  methodSummary: (userId: string) => ["method-summary", userId] as const,
  leaderboardMe: (userId: string) => ["leaderboard-me", userId] as const,
  leaderboardDay: (day: string) => ["leaderboard-day", day] as const,
  leaderboardTotals: (from: string, to: string, scope: string) =>
    ["leaderboard-day", "totals", from, to, scope] as const,
  friends: (userId: string) => ["friends", userId] as const,
  dueReviews: (userId: string) => ["due-reviews", userId] as const,
};
