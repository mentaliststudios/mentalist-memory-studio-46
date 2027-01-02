import { useQuery } from "@tanstack/react-query";
import { Search, UserPlus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { ArtBanner } from "@/components/common/ArtBanner";
import { FramedAvatar } from "@/components/profile/IdentityCard";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { friendsQuery, useSendRequest } from "@/lib/data/friends";
import { publicProfileQuery, searchPeopleQuery } from "@/lib/data/people";
import { TITLES } from "@/lib/goals/cosmetics";
import { useI18n } from "@/lib/i18n/preferences";

/** Title text; an unknown (future event) title falls back to its id. */
export function useTitleLabel() {
  const { t } = useI18n();
  return (id: string) =>
    TITLES.some((x) => x.id === id) ? t(`cos.t.${id}` as "cos.t.newcomer") : id;
}

/** A person's public card: frame, title, bio and a few totals, with a friend request button. */
export function ProfileDialog({
  userId,
  me,
  onClose,
}: {
  userId: string | null;
  me: string;
  onClose: () => void;
}) {
  const { t } = useI18n();
  const label = useTitleLabel();
  const { data: p, isPending } = useQuery(publicProfileQuery(userId));
  const { data: friends } = useQuery(friendsQuery(me));
  const send = useSendRequest(me);
  const known = userId
    ? [
        ...(friends?.lists.friends ?? []),
        ...(friends?.lists.incoming ?? []),
        ...(friends?.lists.outgoing ?? []),
      ].includes(userId)
    : false;

  return (
    <Dialog open={userId !== null} onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="rounded-2xl text-center sm:max-w-sm">
        <DialogHeader className="items-center">
          {p ? <FramedAvatar initial={p.nickname} frame={p.frame} size={72} /> : null}
          <DialogTitle className="text-xl font-extrabold">{p?.nickname ?? "…"}</DialogTitle>
          <DialogDescription>
            {p ? label(p.title) : isPending ? t("pp.loading") : t("pp.missing")}
          </DialogDescription>
        </DialogHeader>
        {p ? (
          <>
            {p.bio ? <p className="hang-quote text-sm text-foreground">“{p.bio}”</p> : null}
            <ul className="grid grid-cols-3 gap-2 text-center">
              <Stat value={p.total} label={t("pp.total")} />
              <Stat value={p.activeDays} label={t("pp.days")} />
              <Stat value={p.bestDay} label={t("pp.best")} />
            </ul>
            <p className="text-xs text-muted-foreground">
              {p.clubName ? t("pp.club", { name: p.clubName }) : t("pp.noClub")} ·{" "}
              {t("pp.joined", { date: p.joined })}
            </p>
            {p.userId !== me && !known ? (
              <Button
                onClick={async () => {
                  try {
                    await send.mutateAsync(p.userId);
                    toast.success(t("pp.sent", { nick: p.nickname }));
                  } catch {
                    toast.error(t("gift.error"));
                  }
                }}
              >
                <UserPlus aria-hidden="true" />
                {t("pp.add")}
              </Button>
            ) : null}
          </>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

function Stat({ value, label }: { value: number; label: string }) {
  return (
    <li className="rounded-xl bg-surface-2 p-2">
      <p className="text-lg font-extrabold tabular-nums text-foreground">{value}</p>
      <p className="text-xs font-semibold text-muted-foreground">{label}</p>
    </li>
  );
}

/** Search people by nickname and open their public card. */
export function PeoplePanel({ userId }: { userId: string }) {
  const { t } = useI18n();
  const label = useTitleLabel();
  const [text, setText] = useState("");
  const [open, setOpen] = useState<string | null>(null);
  const query = text.trim();
  const { data: hits } = useQuery(searchPeopleQuery(query));

  return (
    <section aria-labelledby="people-title" className="panel space-y-3 p-5 md:p-6">
      <ArtBanner
        name="banner-friends"
        id="people-title"
        title={t("pp.title")}
        description={t("pp.desc")}
        fallback={
          <div className="flex items-start gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-rose text-primary">
              <Search className="size-5" aria-hidden="true" />
            </span>
            <div>
              <h2 id="people-title" className="text-xl font-extrabold text-foreground">
                {t("pp.title")}
              </h2>
              <p className="text-sm text-muted-foreground">{t("pp.desc")}</p>
            </div>
          </div>
        }
      />
      <input
        value={text}
        onChange={(e) => setText(e.target.value)}
        maxLength={20}
        aria-label={t("pp.title")}
        placeholder={t("pp.placeholder")}
        className="h-11 w-full rounded-xl border-2 border-border bg-card px-3 text-sm text-foreground"
      />
      {query.length >= 2 ? (
        hits && hits.length > 0 ? (
          <ul className="space-y-1.5">
            {hits.map((h) => (
              <li key={h.userId}>
                <button
                  type="button"
                  onClick={() => setOpen(h.userId)}
                  className="flex w-full items-center gap-3 rounded-xl bg-surface-2 px-3 py-2 text-left transition-colors hover:bg-primary/10"
                >
                  <FramedAvatar initial={h.nickname} frame={h.frame} size={36} />
                  <span className="text-sm font-bold text-foreground">{h.nickname}</span>
                  <span className="text-xs font-semibold text-primary">{label(h.title)}</span>
                </button>
              </li>
            ))}
          </ul>
        ) : hits ? (
          <p className="text-sm text-muted-foreground">{t("pp.none")}</p>
        ) : null
      ) : null}
      <ProfileDialog userId={open} me={userId} onClose={() => setOpen(null)} />
    </section>
  );
}
