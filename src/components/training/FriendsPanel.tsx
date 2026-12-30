import { useQuery } from "@tanstack/react-query";
import { UserPlus } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { ArtImage } from "@/components/common/ArtImage";
import { DuoStatus } from "@/components/training/DuoStatus";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  findByNickname,
  friendsQuery,
  useAcceptRequest,
  useRemoveFriendship,
  useSendRequest,
} from "@/lib/data/friends";
import { checkAddFriend } from "@/lib/data/friendsLogic";
import { isValidNickname } from "@/lib/data/leaderboard";
import { useI18n } from "@/lib/i18n/preferences";

/** Add friends by their public nickname, answer requests and remove friends. */
export function FriendsPanel({ userId, today }: { userId: string; today: string }) {
  const { t } = useI18n();
  const { data } = useQuery(friendsQuery(userId));
  const send = useSendRequest(userId);
  const accept = useAcceptRequest(userId);
  const remove = useRemoveFriendship(userId);
  const [nickname, setNickname] = useState("");
  const [busy, setBusy] = useState(false);

  const name = (id: string) => data?.names[id] ?? "?";
  const fail = () => toast.error(t("friends.error"));

  const onAdd = async (event: FormEvent) => {
    event.preventDefault();
    if (!data || !isValidNickname(nickname)) return;
    setBusy(true);
    try {
      const found = await findByNickname(nickname);
      const check = checkAddFriend(userId, found, data.lists);
      if (check !== "ok" || found === null) {
        toast.error(t(`friends.${check}` as "friends.self"));
        return;
      }
      await send.mutateAsync(found);
      toast.success(t("friends.sent", { nick: nickname }));
      setNickname("");
    } catch {
      fail();
    } finally {
      setBusy(false);
    }
  };

  const lists = data?.lists;
  return (
    <div className="space-y-3 border-t border-border pt-4">
      <h3 className="flex items-center gap-2 text-base font-extrabold text-foreground">
        <UserPlus className="size-4 text-primary" aria-hidden="true" />
        {t("friends.title")}
      </h3>
      <form onSubmit={(e) => void onAdd(e)} className="flex flex-wrap gap-2">
        <label htmlFor="friend-nick" className="sr-only">
          {t("friends.label")}
        </label>
        <Input
          id="friend-nick"
          value={nickname}
          onChange={(e) => setNickname(e.target.value.trim())}
          placeholder={t("friends.placeholder")}
          maxLength={20}
          autoComplete="off"
          className="max-w-xs"
        />
        <Button type="submit" variant="soft" disabled={!isValidNickname(nickname) || busy}>
          {t("friends.add")}
        </Button>
      </form>

      {lists && lists.incoming.length > 0 ? (
        <ul className="space-y-1.5" aria-label={t("friends.incoming")}>
          {lists.incoming.map((id) => (
            <li key={id} className="flex flex-wrap items-center justify-between gap-2 text-sm">
              <span className="font-bold text-foreground">
                {t("friends.wantsToBe", { nick: name(id) })}
              </span>
              <span className="flex gap-2">
                <Button
                  size="sm"
                  disabled={accept.isPending}
                  onClick={() => void accept.mutateAsync(id).catch(fail)}
                >
                  {t("friends.accept")}
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  disabled={remove.isPending}
                  onClick={() => void remove.mutateAsync(id).catch(fail)}
                >
                  {t("friends.decline")}
                </Button>
              </span>
            </li>
          ))}
        </ul>
      ) : null}

      {lists && lists.outgoing.length > 0 ? (
        <ul className="space-y-1.5" aria-label={t("friends.outgoing")}>
          {lists.outgoing.map((id) => (
            <li key={id} className="flex flex-wrap items-center justify-between gap-2 text-sm">
              <span className="text-muted-foreground">
                {t("friends.waiting", { nick: name(id) })}
              </span>
              <Button
                size="sm"
                variant="ghost"
                disabled={remove.isPending}
                onClick={() => void remove.mutateAsync(id).catch(fail)}
              >
                {t("friends.cancel")}
              </Button>
            </li>
          ))}
        </ul>
      ) : null}

      {lists && lists.friends.length > 0 ? (
        <ul className="space-y-1.5" aria-label={t("friends.list")}>
          {lists.friends.map((id) => (
            <li key={id} className="flex flex-wrap items-center justify-between gap-2 text-sm">
              <span className="font-bold text-foreground">{name(id)}</span>
              <Button
                size="sm"
                variant="ghost"
                disabled={remove.isPending}
                onClick={() => void remove.mutateAsync(id).catch(fail)}
              >
                {t("friends.remove")}
              </Button>
              <DuoStatus userId={userId} friendId={id} nickname={name(id)} today={today} />
            </li>
          ))}
        </ul>
      ) : (
        <div className="flex flex-col items-center gap-1 text-center">
          <ArtImage name="empty-friends" className="h-24 w-auto object-contain" fallback={null} />
          <p className="text-sm text-muted-foreground">{t("friends.none")}</p>
        </div>
      )}
      <p className="text-xs text-muted-foreground">{t("friends.privacy")}</p>
    </div>
  );
}
