import { ArtBanner } from "@/components/common/ArtBanner";
import { ArtImage } from "@/components/common/ArtImage";
import { useQuery } from "@tanstack/react-query";
import { Medal } from "lucide-react";
import { useState } from "react";

import { FramedAvatar } from "@/components/profile/IdentityCard";
import { ProfileDialog, useTitleLabel } from "@/components/training/PeoplePanel";
import { myRankingProfileQuery } from "@/lib/data/leaderboard";
import { RECORD_KINDS, recordBoardQuery, type RecordKind } from "@/lib/data/records";
import { useI18n } from "@/lib/i18n/preferences";
import { cn } from "@/lib/utils";

/** Top 10 for each record (flashcards, streaks, fastest perfect session and more). */
export function RecordsPanel({ userId }: { userId: string }) {
  const { t } = useI18n();
  const label = useTitleLabel();
  const [kind, setKind] = useState<RecordKind>("flashcards");
  const [open, setOpen] = useState<string | null>(null);
  const { data: nickname } = useQuery(myRankingProfileQuery(userId));
  const { data: rows, isPending } = useQuery(recordBoardQuery(kind));
  const unit = RECORD_KINDS.find((k) => k.id === kind)?.unit ?? "n";
  const show = (n: number) => t(`rec.${unit}` as "rec.n", { n });

  return (
    <section aria-labelledby="records-title" className="panel space-y-4 p-5 md:p-6">
      <ArtBanner
        name="banner-records"
        id="records-title"
        title={t("rec.title")}
        description={nickname ? t("rec.desc") : t("rec.need")}
        fallback={
          <div className="flex items-start gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-rose text-primary">
              <Medal className="size-5" aria-hidden="true" />
            </span>
            <div>
              <h2 id="records-title" className="text-xl font-extrabold text-foreground">
                {t("rec.title")}
              </h2>
              <p className="text-sm text-muted-foreground">
                {nickname ? t("rec.desc") : t("rec.need")}
              </p>
            </div>
          </div>
        }
      />

      <ul className="flex flex-wrap gap-2" aria-label={t("rec.title")}>
        {RECORD_KINDS.map((k) => (
          <li key={k.id}>
            <button
              type="button"
              aria-pressed={kind === k.id}
              onClick={() => setKind(k.id)}
              className={cn(
                "rounded-full border-2 px-3 py-1 text-xs font-bold transition-colors",
                kind === k.id
                  ? "border-primary bg-primary/15 text-foreground"
                  : "border-border text-muted-foreground hover:border-primary",
              )}
            >
              {t(`rec.k.${k.id}` as "rec.k.flashcards")}
            </button>
          </li>
        ))}
      </ul>

      {rows && rows.length > 0 ? (
        <ol className="space-y-1.5">
          {rows.map((r) => (
            <li key={r.userId}>
              <button
                type="button"
                onClick={() => setOpen(r.userId)}
                className={cn(
                  "flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left transition-colors hover:bg-primary/10",
                  r.isMe ? "bg-primary/15" : "bg-surface-2",
                )}
              >
                <span
                  className={cn(
                    "w-6 text-sm font-extrabold",
                    r.pos <= 3 ? "text-primary" : "text-muted-foreground",
                  )}
                >
                  {r.pos}
                </span>
                <FramedAvatar initial={r.nickname} frame={r.frame} size={32} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-bold text-foreground">
                    {r.nickname}
                    {r.isMe ? ` (${t("rec.you")})` : ""}
                  </span>
                  <span className="block truncate text-xs font-semibold text-primary">
                    {label(r.title)}
                  </span>
                </span>
                <span className="text-sm font-extrabold tabular-nums text-foreground">
                  {show(r.value)}
                </span>
              </button>
            </li>
          ))}
        </ol>
      ) : isPending ? null : (
        <div className="space-y-2 text-center">
          <ArtImage
            name="empty-records"
            fallback={null}
            className="mx-auto h-32 w-auto object-contain"
          />
          <p className="text-sm text-muted-foreground">{t("rec.empty")}</p>
        </div>
      )}
      <ProfileDialog userId={open} me={userId} onClose={() => setOpen(null)} />
    </section>
  );
}
