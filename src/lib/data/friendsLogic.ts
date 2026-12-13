export interface FriendshipRow {
  requesterId: string;
  addresseeId: string;
  status: "pending" | "accepted";
}

export interface FriendLists {
  /** Ids of accepted friends. */
  friends: string[];
  /** People who asked me and wait for my answer. */
  incoming: string[];
  /** People I asked who have not answered yet. */
  outgoing: string[];
}

/** Sorts friendship rows into the three lists the person cares about, as seen by `me`. */
export function classifyFriendships(rows: readonly FriendshipRow[], me: string): FriendLists {
  const lists: FriendLists = { friends: [], incoming: [], outgoing: [] };
  for (const row of rows) {
    const mine = row.requesterId === me;
    if (!mine && row.addresseeId !== me) continue;
    const other = mine ? row.addresseeId : row.requesterId;
    if (row.status === "accepted") lists.friends.push(other);
    else (mine ? lists.outgoing : lists.incoming).push(other);
  }
  return lists;
}

export type AddFriendCheck = "ok" | "self" | "not-found" | "already";

/** Whether `me` can send a request to the person found by nickname (null = nobody found). */
export function checkAddFriend(
  me: string,
  found: string | null,
  lists: FriendLists,
): AddFriendCheck {
  if (found === null) return "not-found";
  if (found === me) return "self";
  const known = [...lists.friends, ...lists.incoming, ...lists.outgoing];
  return known.includes(found) ? "already" : "ok";
}
