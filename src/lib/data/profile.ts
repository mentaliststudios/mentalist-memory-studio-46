import { queryOptions, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef } from "react";

import { supabase } from "@/integrations/supabase/client";
import { queryKeys } from "./keys";
import { adoptProfilePreferences } from "@/lib/i18n/preferences";
import type { Locale } from "@/lib/i18n/locales";
import type { Currency } from "@/lib/i18n/region";
import type { ProfileValues } from "./validation";

const PROFILE_COLUMNS =
  "id, display_name, avatar_path, locale, country, currency, timezone, created_at, updated_at";

export interface MyProfile {
  id: string;
  display_name: string | null;
  /** Path of the profile photo in the private image bucket; null = no photo. */
  avatar_path: string | null;
  /** null = never chose (the interface then follows the browser). */
  locale: string | null;
  country: string | null;
  currency: string | null;
  timezone: string;
  created_at: string;
  updated_at: string;
}

async function selectProfile(userId: string) {
  const { data, error } = await supabase
    .from("profiles")
    .select(PROFILE_COLUMNS)
    .eq("id", userId)
    .maybeSingle();
  if (error) throw error;
  return data;
}

/** The signed-in user's own profile (row security limits reads to their own row). */
export const myProfileQuery = (userId: string) =>
  queryOptions({
    queryKey: queryKeys.profile(userId),
    queryFn: async (): Promise<MyProfile | null> => {
      const profile = await selectProfile(userId);
      if (profile) return profile;
      // Missing profile (e.g. the signup trigger failed): create it for this account only.
      const { error } = await supabase.rpc("ensure_my_profile");
      if (error) throw error;
      return selectProfile(userId);
    },
    staleTime: 5 * 60 * 1000,
  });

/** Updates the signed-in user's editable profile fields. */
export function useUpdateProfile(userId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (values: ProfileValues): Promise<MyProfile> => {
      const { data, error } = await supabase
        .from("profiles")
        .update({ display_name: values.displayName, timezone: values.timezone })
        .eq("id", userId)
        .select(PROFILE_COLUMNS)
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: (profile) => {
      queryClient.setQueryData(queryKeys.profile(userId), profile);
      // Day boundaries for streaks and calendars depend on the time zone.
      void queryClient.invalidateQueries({ queryKey: queryKeys.activity(userId) });
    },
  });
}

export interface RegionPatch {
  locale?: Locale;
  country?: string | null;
  currency?: Currency | null;
}

/** Saves language / country / currency choices on the signed-in user's profile. */
export function useSaveRegionPreferences(userId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (patch: RegionPatch): Promise<MyProfile | null> => {
      if (!userId || Object.keys(patch).length === 0) return null;
      const { data, error } = await supabase
        .from("profiles")
        .update(patch)
        .eq("id", userId)
        .select(PROFILE_COLUMNS)
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: (profile) => {
      if (profile) queryClient.setQueryData(queryKeys.profile(userId), profile);
    },
    onError: (error) => {
      // The choice already applies on this device; it will be pushed again at next sign-in.
      console.warn("Could not save language/region preferences to the profile", error);
    },
  });
}

/**
 * Once per sign-in: profile choices win over this device's, and choices made here that the
 * profile doesn't have yet are saved to it. Never changes anything while signed out.
 */
export function useSyncProfilePreferences(userId: string) {
  const { data: profile } = useQuery({ ...myProfileQuery(userId), enabled: Boolean(userId) });
  const save = useSaveRegionPreferences(userId);
  const syncedFor = useRef<string | null>(null);
  const profileId = profile?.id ?? null;
  useEffect(() => {
    if (!profile || syncedFor.current === profile.id) return;
    syncedFor.current = profile.id;
    const toPush = adoptProfilePreferences(profile);
    if (Object.keys(toPush).length > 0) save.mutate(toPush);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- run once per signed-in profile
  }, [profileId]);
}
