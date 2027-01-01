import { useEffect } from "react";
import { toast } from "sonner";

import { clearPendingInvite, pendingInviteCode, redeemInvite } from "@/lib/data/invites";
import { grantChest } from "@/lib/goals/chests";
import { walletStore } from "@/lib/goals/coins";
import { INVITE_WELCOME_GRANT } from "@/lib/goals/invites";
import { useI18n } from "@/lib/i18n/preferences";

/** After the first sign-in, uses the invite code that came with the link (once). */
export function useRedeemInvite(userId: string) {
  const { t } = useI18n();
  useEffect(() => {
    const code = pendingInviteCode();
    if (!code) return;
    let cancelled = false;
    redeemInvite(code)
      .then((result) => {
        clearPendingInvite();
        if (cancelled || result !== "ok") return;
        const next = grantChest(walletStore.get(), INVITE_WELCOME_GRANT, "common");
        if (next) walletStore.set(next);
        toast.success(t("invite.welcome"));
      })
      .catch(() => {
        // Network trouble: the code stays saved and is tried again next time.
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);
}
