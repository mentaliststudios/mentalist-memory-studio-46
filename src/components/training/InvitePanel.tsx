import { useQuery } from "@tanstack/react-query";
import { Copy, Share2 } from "lucide-react";
import { toast } from "sonner";

import { ArtImage } from "@/components/common/ArtImage";
import { Button } from "@/components/ui/button";
import { inviteLink, myInviteCodeQuery, referralStatsQuery } from "@/lib/data/invites";
import { grantChest } from "@/lib/goals/chests";
import { walletStore } from "@/lib/goals/coins";
import { INVITE_TIERS, inviteGrantId, inviteTierState, nextInviteTier } from "@/lib/goals/invites";
import { useI18n } from "@/lib/i18n/preferences";
import { cn } from "@/lib/utils";

/** Invite link, how many friends joined, and the chests earned for it. */
export function InvitePanel({ userId }: { userId: string }) {
  const { t } = useI18n();
  const [wallet, setWallet] = walletStore.useValue();
  const codeQuery = useQuery(myInviteCodeQuery(userId));
  const { data: stats } = useQuery(referralStatsQuery(userId));
  const code = codeQuery.data;
  const active = stats?.active ?? 0;
  const next = nextInviteTier(active);
  const link = code ? inviteLink(code, window.location.origin) : "";

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      toast.success(t("invite.copied"));
    } catch {
      toast.error(t("invite.copyError"));
    }
  };
  const share = async () => {
    try {
      await navigator.share({ title: "Mentalist", text: t("invite.shareText"), url: link });
    } catch {
      // Closing the share sheet is not an error.
    }
  };

  return (
    <section aria-labelledby="invite-title" className="panel space-y-4 p-5 md:p-6">
      <div className="flex items-start gap-3">
        <ArtImage name="icon-gift" className="size-12 shrink-0 object-contain" fallback={null} />
        <div>
          <h2 id="invite-title" className="text-xl font-extrabold text-foreground">
            {t("invite.title")}
          </h2>
          <p className="text-sm text-muted-foreground">{t("invite.desc")}</p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <output
          aria-label={t("invite.code")}
          className="rounded-xl border-2 border-dashed border-primary/60 bg-primary/10 px-4 py-2 font-mono text-lg font-extrabold tracking-widest text-foreground"
        >
          {code ?? "········"}
        </output>
        <Button type="button" onClick={copy} disabled={!code}>
          <Copy aria-hidden="true" />
          {t("invite.copy")}
        </Button>
        {typeof navigator !== "undefined" && "share" in navigator ? (
          <Button type="button" variant="outline" onClick={share} disabled={!code}>
            <Share2 aria-hidden="true" />
            {t("invite.share")}
          </Button>
        ) : null}
      </div>

      <p className="text-sm font-semibold text-foreground">
        {t("invite.stats", { active, total: stats?.total ?? 0 })}
        {next ? (
          <span className="font-normal text-muted-foreground">
            {" · "}
            {t("invite.next", { n: next.n - active })}
          </span>
        ) : null}
      </p>

      <ul className="grid gap-2 sm:grid-cols-2">
        {INVITE_TIERS.map((tier) => {
          const state = inviteTierState(tier.n, active, wallet);
          return (
            <li
              key={tier.n}
              className={cn(
                "flex items-center justify-between gap-2 rounded-xl border-2 p-3",
                state === "ready" ? "border-primary" : "border-border",
              )}
            >
              <div className="flex items-center gap-2">
                <ArtImage
                  name={`chest-${tier.rarity}-closed`}
                  className={cn(
                    "size-10 object-contain",
                    state === "locked" && "opacity-50 grayscale",
                  )}
                  fallback={null}
                />
                <div>
                  <p className="text-sm font-extrabold text-foreground">
                    {t("invite.tier", { n: tier.n })}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {t(`chest.r.${tier.rarity}` as "chest.r.rare")}
                  </p>
                </div>
              </div>
              {state === "ready" ? (
                <Button
                  size="sm"
                  onClick={() => {
                    const updated = grantChest(wallet, inviteGrantId(tier.n), tier.rarity);
                    if (updated) {
                      setWallet(updated);
                      toast.success(t("invite.reward"));
                    }
                  }}
                >
                  {t("invite.claim")}
                </Button>
              ) : (
                <span className="text-xs font-semibold text-muted-foreground">
                  {state === "claimed" ? t("invite.claimed") : t("invite.locked")}
                </span>
              )}
            </li>
          );
        })}
      </ul>
      <p className="text-xs text-muted-foreground">{t("invite.rules")}</p>
    </section>
  );
}
