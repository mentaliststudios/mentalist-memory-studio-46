import { useQuery } from "@tanstack/react-query";
import { Camera, Crown, Flame, Lock } from "lucide-react";
import { useEffect, useMemo, useRef, useState, type ChangeEvent } from "react";
import { toast } from "sonner";

import { ArtImage } from "@/components/common/ArtImage";
import { FRAME_ART, FRAME_FIT, hasArt } from "@/lib/art";
import { useSessionUser } from "@/lib/auth/use-session-user";
import { useRemoveAvatar, useSetAvatar } from "@/lib/data/avatar";
import { ImageError, MEMORY_IMAGE_TYPES, useMemoryImageUrl } from "@/lib/data/memoryImages";
import { activityQuery } from "@/lib/data/activity";
import { myIdentityQuery, useSaveIdentity } from "@/lib/data/people";
import { myProfileQuery } from "@/lib/data/profile";
import { dayKey } from "@/lib/data/stats";
import { summarizePractice } from "@/lib/data/summary";
import { evaluateAchievements, levelFor, metricValues } from "@/lib/achievements";
import { extraXp, walletStore } from "@/lib/goals/coins";
import {
  equippedStore,
  frameColor,
  FRAMES,
  isUnlocked,
  SOCIETY,
  societyTier,
  TITLES,
  type IdentityStats,
} from "@/lib/goals/cosmetics";
import { useI18n } from "@/lib/i18n/preferences";
import { divisionState } from "@/lib/training/division";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** A round initial with a coloured ring: the frame someone equipped. */
export function FramedAvatar({
  initial,
  frame,
  size = 56,
  photoUrl,
}: {
  initial: string;
  frame: string;
  size?: number;
  /** A profile photo; it covers the initial inside the round frame. */
  photoUrl?: string | null;
}) {
  const color = frameColor(frame);
  const artName = FRAME_ART[frame];
  const fit = artName ? FRAME_FIT[artName] : undefined;
  const frameArt = artName && fit && size >= 48 && hasArt(artName) ? artName : null;
  const frameFit = frameArt ? FRAME_FIT[frameArt] : undefined;
  return (
    <span
      aria-hidden="true"
      className="relative grid shrink-0 place-items-center rounded-full bg-card font-extrabold text-foreground"
      style={{
        width: size,
        height: size,
        fontSize: size / 2.4,
        boxShadow: frameArt
          ? undefined
          : color
            ? `0 0 0 3px ${color}, 0 0 16px ${color}88`
            : "0 0 0 2px var(--border)",
      }}
    >
      {initial.slice(0, 1).toUpperCase()}
      {photoUrl ? (
        <img
          src={photoUrl}
          alt=""
          draggable={false}
          className="absolute inset-0 size-full rounded-full object-cover"
        />
      ) : null}
      {frameArt && frameFit ? (
        <ArtImage
          name={frameArt}
          fallback={null}
          className="pointer-events-none absolute max-w-none"
          style={{ width: `${frameFit.w}%`, left: `${frameFit.l}%`, top: `${frameFit.t}%` }}
        />
      ) : null}
    </span>
  );
}

/** Titles, frames and the Streak Society. Everything here is earned; nothing can be bought. */
export function IdentityCard() {
  const { t } = useI18n();
  const user = useSessionUser();
  const { data: activity } = useQuery(activityQuery(user.id));
  const { data: profile } = useQuery(myProfileQuery(user.id));
  const [wallet] = walletStore.useValue();
  const [equipped, setEquipped] = equippedStore.useValue();
  const { data: shared } = useQuery(myIdentityQuery(user.id));
  const save = useSaveIdentity(user.id);
  const [bio, setBio] = useState<string | null>(null);
  useEffect(() => {
    if (shared && bio === null) setBio(shared.bio);
  }, [shared, bio]);
  const timeZone = profile?.timezone ?? "UTC";
  const { data: photoUrl } = useMemoryImageUrl(profile?.avatar_path);
  const fileRef = useRef<HTMLInputElement>(null);
  const setAvatar = useSetAvatar(user.id, profile?.avatar_path);
  const removeAvatar = useRemoveAvatar(user.id, profile?.avatar_path);
  const onPhoto = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setAvatar.mutate(file, {
      onSuccess: () => toast.success(t("avatar.saved")),
      onError: (error) =>
        toast.error(
          error instanceof ImageError ? t(`pal.img.err.${error.code}`) : t("avatar.error"),
        ),
    });
  };

  const stats = useMemo<IdentityStats>(() => {
    if (!activity)
      return {
        streakBest: 0,
        divisionBest: 0,
        achievements: 0,
        level: 1,
        chestsOpened: wallet.chestsOpened,
      };
    const summary = summarizePractice(activity, timeZone);
    const values = metricValues(summary, activity);
    const earned = evaluateAchievements(values).filter((a) => a.earned).length;
    const div = divisionState(activity.sessions, timeZone, dayKey(new Date(), timeZone));
    return {
      streakBest: summary.longestStreak,
      divisionBest: div.best,
      achievements: earned,
      level: levelFor(values, earned, extraXp(wallet, activity.sessions)).level,
      chestsOpened: wallet.chestsOpened,
    };
  }, [activity, timeZone, wallet]);

  const society = societyTier(stats.streakBest);
  const name = profile?.display_name || user.email || "?";
  const titleOk = isUnlocked(TITLES, equipped.title, stats);
  const frameOk = isUnlocked(FRAMES, equipped.frame, stats);
  const shownTitle = titleOk ? equipped.title : "newcomer";
  const shownFrame = frameOk ? equipped.frame : "none";

  // People who joined the ranking publish what they equip, so others see it.
  const equip = (next: { title?: string; frame?: string }) => {
    setEquipped({ ...equipped, ...next });
    if (shared) save.mutate(next, { onError: () => toast.error(t("gift.error")) });
  };

  return (
    <section aria-labelledby="identity-title" className="panel space-y-5 p-5 md:p-6">
      <div className="flex items-center gap-4">
        <FramedAvatar initial={name} frame={shownFrame} size={72} photoUrl={photoUrl} />
        <div className="min-w-0">
          <h2 id="identity-title" className="text-xl font-extrabold text-foreground">
            {t("cos.title")}
          </h2>
          <p className="text-sm font-bold text-primary">
            {t(`cos.t.${shownTitle}` as "cos.t.newcomer")}
          </p>
          <p className="text-xs text-muted-foreground">{t("cos.desc")}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <input
              ref={fileRef}
              type="file"
              accept={MEMORY_IMAGE_TYPES.join(",")}
              className="sr-only"
              tabIndex={-1}
              aria-hidden="true"
              onChange={onPhoto}
            />
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={setAvatar.isPending}
              onClick={() => fileRef.current?.click()}
            >
              <Camera aria-hidden="true" />
              {profile?.avatar_path ? t("avatar.change") : t("avatar.add")}
            </Button>
            {profile?.avatar_path ? (
              <Button
                type="button"
                size="sm"
                variant="ghost"
                disabled={removeAvatar.isPending}
                onClick={() =>
                  removeAvatar.mutate(undefined, { onError: () => toast.error(t("avatar.error")) })
                }
              >
                {t("avatar.remove")}
              </Button>
            ) : null}
          </div>
        </div>
      </div>

      <div className="space-y-2">
        <h3 className="flex items-center gap-2 text-sm font-extrabold text-foreground">
          <Flame className="size-4 text-primary" aria-hidden="true" />
          {t("cos.society")}
        </h3>
        <ul className="grid grid-cols-3 gap-2">
          {SOCIETY.map((days, i) => (
            <li
              key={days}
              className={cn(
                "rounded-xl border-2 p-2 text-center text-xs font-bold",
                i <= society.index
                  ? "border-primary text-foreground"
                  : "border-border text-muted-foreground",
              )}
            >
              <ArtImage
                name="icon-crown"
                className="mx-auto mb-1 size-7 object-contain"
                fallback={<Crown className="mx-auto mb-1 size-4" aria-hidden="true" />}
              />
              {t(`cos.s.${days}` as "cos.s.30")}
              <span className="block font-semibold">{t("cos.days", { n: days })}</span>
            </li>
          ))}
        </ul>
        <p className="text-xs text-muted-foreground">
          {society.next === null
            ? t("cos.societyTop")
            : t("cos.societyNext", {
                n: Math.max(0, society.next - stats.streakBest),
                days: society.next,
              })}
        </p>
      </div>

      <div className="space-y-2">
        <h3 className="text-sm font-extrabold text-foreground">{t("cos.titles")}</h3>
        <ul className="flex flex-wrap gap-2">
          {TITLES.map((c) => {
            const ok = isUnlocked(TITLES, c.id, stats);
            const on = shownTitle === c.id;
            return (
              <li key={c.id}>
                <button
                  type="button"
                  disabled={!ok}
                  aria-pressed={on}
                  onClick={() => equip({ title: c.id })}
                  className={cn(
                    "flex items-center gap-1.5 rounded-full border-2 px-3 py-1 text-xs font-bold transition-colors",
                    on
                      ? "border-primary bg-primary/15 text-foreground"
                      : "border-border text-muted-foreground",
                    ok ? "hover:border-primary" : "opacity-60",
                  )}
                >
                  {ok ? null : <Lock className="size-3" aria-hidden="true" />}
                  {t(`cos.t.${c.id}` as "cos.t.newcomer")}
                  {c.unlocked === null ? (
                    <span className="rounded bg-border px-1 text-[10px] uppercase">
                      {t("cos.event")}
                    </span>
                  ) : null}
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="space-y-2">
        <h3 className="text-sm font-extrabold text-foreground">{t("cos.frames")}</h3>
        <ul className="flex flex-wrap gap-3">
          {FRAMES.map((c) => {
            const ok = isUnlocked(FRAMES, c.id, stats);
            const on = shownFrame === c.id;
            return (
              <li key={c.id}>
                <button
                  type="button"
                  disabled={!ok}
                  aria-pressed={on}
                  aria-label={t(`cos.f.${c.id}` as "cos.f.none")}
                  title={t(`cos.f.${c.id}` as "cos.f.none")}
                  onClick={() => equip({ frame: c.id })}
                  className={cn(
                    "rounded-full p-1",
                    on && "ring-2 ring-primary",
                    !ok && "opacity-40",
                  )}
                >
                  <FramedAvatar initial={name} frame={c.id} size={40} />
                </button>
              </li>
            );
          })}
        </ul>
        <p className="text-xs text-muted-foreground">{shared ? t("cos.public") : t("cos.local")}</p>
      </div>

      {shared ? (
        <div className="space-y-2">
          <label htmlFor="bio" className="text-sm font-extrabold text-foreground">
            {t("cos.bio")}
          </label>
          <div className="flex gap-2">
            <input
              id="bio"
              value={bio ?? ""}
              maxLength={80}
              onChange={(e) => setBio(e.target.value)}
              placeholder={t("cos.bioPlaceholder")}
              className="h-11 min-w-0 flex-1 rounded-xl border-2 border-border bg-card px-3 text-sm text-foreground"
            />
            <Button
              size="sm"
              disabled={save.isPending || bio === shared.bio}
              onClick={() =>
                save.mutate(
                  { bio: (bio ?? "").trim() },
                  {
                    onSuccess: () => toast.success(t("cos.saved")),
                    onError: () => toast.error(t("gift.error")),
                  },
                )
              }
            >
              {t("cos.save")}
            </Button>
          </div>
        </div>
      ) : null}
    </section>
  );
}
