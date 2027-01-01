import { createFileRoute, Outlet, redirect, useLocation } from "@tanstack/react-router";
import { useEffect, useRef } from "react";

import { useAchievementToasts } from "@/components/achievements/useAchievementToasts";
import { useRedeemInvite } from "@/components/auth/useRedeemInvite";
import { AuthPending } from "@/components/auth/AuthPending";
import { useReminders } from "@/components/layout/useReminders";
import { FeaturedFab } from "@/components/layout/FeaturedFab";
import { AppShell } from "@/components/layout/AppShell";
import { getVerifiedUser } from "@/lib/auth/session";
import { useSyncProfilePreferences } from "@/lib/data/profile";

// Sign-in gate for every app section. ssr:false because the session lives in browser storage.
export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async ({ location }) => {
    const user = await getVerifiedUser();
    if (!user) {
      throw redirect({ to: "/login", search: { redirect: location.href }, replace: true });
    }
    return { user };
  },
  pendingComponent: AuthPending,
  component: AuthenticatedLayout,
});

function AuthenticatedLayout() {
  const { user } = Route.useRouteContext();
  useSyncProfilePreferences(user.id);
  useAchievementToasts(user.id);
  useRedeemInvite(user.id);
  useReminders(user.id);
  const pathname = useLocation({ select: (location) => location.pathname });
  // The first screen after loading appears with the splash, not with the page transition.
  const firstRender = useRef(true);
  useEffect(() => {
    firstRender.current = false;
  }, []);
  return (
    <AppShell>
      {/* Keyed by path so each page fades in; plain opacity/transform keeps it smooth. */}
      <div key={pathname} className={firstRender.current ? undefined : "animate-page"}>
        <Outlet />
      </div>
      <FeaturedFab />
    </AppShell>
  );
}
