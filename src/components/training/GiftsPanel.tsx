import { ArtImage } from "@/components/common/ArtImage";
import { useQuery } from "@tanstack/react-query";
import { Gift } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { friendsQuery } from "@/lib/data/friends";
import { receivedGiftsQuery, useOpenGift, useSendGift } from "@/lib/data/gifts";
import { spendCoins, walletStore } from "@/lib/goals/coins";
import { GIFT_KINDS, GIFTS, isGiftKind, receiveGift, type GiftKind } from "@/lib/goals/chests";
import { useI18n } from "@/lib/i18n/preferences";

/** Send a gift to a friend and open the ones you received. */
export function GiftsPanel({ userId }: { userId: string }) {
  const { t } = useI18n();
  const { data: friends } = useQuery(friendsQuery(userId));
  const { data: inbox } = useQuery(receivedGiftsQuery(userId));
  const send = useSendGift(userId);
  const open = useOpenGift(userId);
  const [wallet, setWallet] = walletStore.useValue();
  const name = (id: string) => friends?.names[id] ?? "?";
  const friendIds = friends?.lists.friends ?? [];

  const onSend = async (receiverId: string, kind: GiftKind) => {
    const paid = spendCoins(wallet, GIFTS[kind].cost);
    if (!paid) {
      toast.error(t("gift.noCoins", { n: GIFTS[kind].cost }));
      return;
    }
    try {
      await send.mutateAsync({ receiverId, kind });
      if (GIFTS[kind].cost > 0) setWallet(paid);
      toast.success(t("gift.sent", { nick: name(receiverId) }));
    } catch {
      toast.error(t("gift.error"));
    }
  };

  const onOpen = async (id: string, kind: string) => {
    if (!isGiftKind(kind)) return;
    try {
      const fresh = await open.mutateAsync(id);
      if (!fresh) return;
      const next = receiveGift(wallet, id, kind);
      if (next) setWallet(next);
      toast.success(t(`gift.got.${kind}` as "gift.got.cheer"));
    } catch {
      toast.error(t("gift.error"));
    }
  };

  return (
    <section aria-labelledby="gifts-title" className="panel space-y-4 p-5 md:p-6">
      <div className="flex items-start gap-3">
        <ArtImage
          name="icon-gift"
          className="size-12 shrink-0 object-contain"
          fallback={
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-rose text-primary">
              <Gift className="size-5" aria-hidden="true" />
            </span>
          }
        />
        <div>
          <h2 id="gifts-title" className="text-xl font-extrabold text-foreground">
            {t("gift.title")}
          </h2>
          <p className="text-sm text-muted-foreground">{t("gift.desc")}</p>
        </div>
      </div>

      {inbox && inbox.length > 0 ? (
        <ul className="space-y-1.5" aria-label={t("gift.inbox")}>
          {inbox.map((g) => (
            <li
              key={g.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl border-2 border-primary px-3 py-2 text-sm"
            >
              <span className="font-semibold text-foreground">
                {t(`gift.from.${isGiftKind(g.kind) ? g.kind : "cheer"}` as "gift.from.cheer", {
                  nick: name(g.senderId),
                })}
              </span>
              <Button size="sm" disabled={open.isPending} onClick={() => void onOpen(g.id, g.kind)}>
                {t("gift.open")}
              </Button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-muted-foreground">{t("gift.none")}</p>
      )}

      {friendIds.length > 0 ? (
        <ul className="space-y-2">
          {friendIds.map((id) => (
            <li key={id} className="space-y-1.5 rounded-xl bg-surface-2 p-3">
              <p className="text-sm font-bold text-foreground">{name(id)}</p>
              <div className="flex flex-wrap gap-2">
                {GIFT_KINDS.map((kind) => (
                  <Button
                    key={kind}
                    size="sm"
                    variant="soft"
                    disabled={send.isPending}
                    onClick={() => void onSend(id, kind)}
                  >
                    {t(`gift.kind.${kind}` as "gift.kind.cheer")}
                    {GIFTS[kind].cost > 0 ? ` · ${GIFTS[kind].cost}` : ""}
                  </Button>
                ))}
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-muted-foreground">{t("gift.needFriends")}</p>
      )}
      <p className="text-xs text-muted-foreground">{t("gift.limit")}</p>
    </section>
  );
}
