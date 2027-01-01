import { queryOptions } from "@tanstack/react-query";

import { supabase } from "@/integrations/supabase/client";

const PENDING_KEY = "mentalist-pending-invite";
const CODE_PATTERN = /^[0-9A-F]{8}$/;

/** A valid invite code in upper case, or null. */
export function parseInviteCode(raw: string | null | undefined): string | null {
  const code = (raw ?? "").trim().toUpperCase();
  return CODE_PATTERN.test(code) ? code : null;
}

export function inviteLink(code: string, origin: string): string {
  return `${origin}/signup?ref=${code}`;
}

/** Keeps the code from an invite link until the new account is signed in. */
export function rememberInviteFromUrl(search: string): void {
  const code = parseInviteCode(new URLSearchParams(search).get("ref"));
  if (!code) return;
  try {
    localStorage.setItem(PENDING_KEY, code);
  } catch {
    // Storage can be blocked: the invite is then simply not remembered.
  }
}

export function pendingInviteCode(): string | null {
  try {
    return parseInviteCode(localStorage.getItem(PENDING_KEY));
  } catch {
    return null;
  }
}

export function clearPendingInvite(): void {
  try {
    localStorage.removeItem(PENDING_KEY);
  } catch {
    // ignore
  }
}

export type RedeemResult = "ok" | "invalid" | "self" | "already" | "late";

export async function redeemInvite(code: string): Promise<RedeemResult> {
  const { data, error } = await supabase.rpc("redeem_invite", { p_code: code });
  if (error) throw error;
  return data as RedeemResult;
}

export const myInviteCodeQuery = (userId: string) =>
  queryOptions({
    queryKey: ["invite-code", userId],
    queryFn: async (): Promise<string> => {
      const { data, error } = await supabase.rpc("my_invite_code");
      if (error) throw error;
      return data;
    },
    staleTime: Infinity,
  });

export const referralStatsQuery = (userId: string) =>
  queryOptions({
    queryKey: ["referral-stats", userId],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("my_referral_stats");
      if (error) throw error;
      const row = data?.[0];
      return { total: Number(row?.total ?? 0), active: Number(row?.active ?? 0) };
    },
    staleTime: 60_000,
  });
