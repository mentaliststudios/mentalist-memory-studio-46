import { Coins, Rocket, ShieldPlus, Sparkles, Zap } from "lucide-react";
import { useEffect, useState } from "react";

import { ArtImage } from "@/components/common/ArtImage";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { hasArt, type ArtName } from "@/lib/art";
import type { ChestReward, Rarity } from "@/lib/goals/chests";
import { useI18n } from "@/lib/i18n/preferences";
import { cn } from "@/lib/utils";

/** Tint of each rarity: body colour, glow colour. */
const TINT: Record<Rarity, { body: string; glow: string; text: string }> = {
  common: { body: "#34d399", glow: "rgba(52,211,153,0.55)", text: "text-emerald-400" },
  rare: { body: "#fbbf24", glow: "rgba(251,191,36,0.55)", text: "text-amber-400" },
  epic: { body: "#e879f9", glow: "rgba(232,121,249,0.6)", text: "text-fuchsia-400" },
  legendary: { body: "#ff3b4f", glow: "rgba(255,59,79,0.7)", text: "text-red-400" },
};

const SPARKS = [0, 40, 80, 120, 160, 200, 240, 280, 320];
const SHAKE_MS = 900;

type Phase = "closed" | "shaking" | "open";

interface Props {
  /** The chest being opened; null keeps the dialog closed. */
  chest: { rarity: Rarity; reward: ChestReward } | null;
  onClose: () => void;
}

/** Animated chest opening. The wallet is already updated; this only shows what was won. */
export function ChestOpener({ chest, onClose }: Props) {
  const { t } = useI18n();
  const [phase, setPhase] = useState<Phase>("closed");

  useEffect(() => {
    setPhase("closed");
  }, [chest]);

  useEffect(() => {
    if (phase !== "shaking") return;
    const id = window.setTimeout(() => setPhase("open"), SHAKE_MS);
    return () => window.clearTimeout(id);
  }, [phase]);

  const rarity = chest?.rarity ?? "common";
  const tint = TINT[rarity];
  const closedArt: ArtName = `chest-${rarity}-closed`;
  const openArt: ArtName = `chest-${rarity}-open`;
  const chestArt = hasArt(closedArt) && hasArt(openArt);
  const rewards = chest
    ? [
        {
          key: "coins",
          icon: Coins,
          art: "icon-coin" as ArtName,
          value: `+${chest.reward.coins}`,
          label: t("chest.coins"),
        },
        {
          key: "xp",
          icon: Zap,
          art: "icon-xp" as ArtName,
          value: `+${chest.reward.xp}`,
          label: "XP",
        },
        ...(chest.reward.freezes > 0
          ? [
              {
                key: "freeze",
                icon: ShieldPlus,
                art: "icon-freeze" as ArtName,
                value: `+${chest.reward.freezes}`,
                label: t("chest.freeze"),
              },
            ]
          : []),
        ...(chest.reward.boosts > 0
          ? [
              {
                key: "boost",
                icon: Rocket,
                art: "icon-boost" as ArtName,
                value: `+${chest.reward.boosts}`,
                label: t("boost.chip"),
              },
            ]
          : []),
      ]
    : [];

  return (
    <Dialog open={chest !== null} onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="overflow-hidden rounded-2xl text-center sm:max-w-sm">
        <DialogHeader className="items-center">
          <DialogTitle className={cn("text-2xl font-extrabold", tint.text)}>
            {t(`chest.r.${rarity}` as "chest.r.common")} {t("chest.word")}
          </DialogTitle>
          <DialogDescription>
            {phase === "open" ? t("chest.won") : t("chest.tapHint")}
          </DialogDescription>
        </DialogHeader>

        <div className="relative mx-auto grid h-44 w-full place-items-center" aria-hidden="true">
          <span
            className="absolute size-40 rounded-full blur-2xl"
            style={{ background: tint.glow, opacity: phase === "closed" ? 0.35 : 0.8 }}
          />
          {phase === "open" ? (
            <>
              <span
                className="absolute size-32 animate-[var(--animate-burst)] rounded-full"
                style={{
                  background: `radial-gradient(circle, #fff, ${tint.glow} 60%, transparent)`,
                }}
              />
              {SPARKS.map((a) => (
                <span
                  key={a}
                  className="absolute size-2 animate-[var(--animate-spark)] rounded-full"
                  style={{ background: tint.body, ["--a" as string]: `${a}deg` }}
                />
              ))}
              <ArtImage
                name="fx-sparkles"
                fallback={null}
                className="absolute size-56 animate-[var(--animate-twinkle)] object-contain"
              />
              {rarity !== "common" ? (
                <ArtImage
                  name="fx-confetti"
                  fallback={null}
                  className="absolute size-60 animate-[var(--animate-confetti)] object-contain"
                />
              ) : null}
            </>
          ) : null}
          {chestArt ? (
            <ArtImage
              name={phase === "open" ? openArt : closedArt}
              fallback={null}
              className={cn(
                "relative h-40 w-auto max-w-full object-contain",
                phase === "closed" && "animate-[var(--animate-chest-idle)]",
                phase === "shaking" && "animate-[var(--animate-chest-shake)]",
              )}
            />
          ) : (
            <svg
              viewBox="0 0 120 100"
              className={cn(
                "relative h-36 w-44",
                phase === "closed" && "animate-[var(--animate-chest-idle)]",
                phase === "shaking" && "animate-[var(--animate-chest-shake)]",
              )}
            >
              <rect x="12" y="44" width="96" height="48" rx="8" fill={tint.body} />
              <rect x="12" y="44" width="96" height="48" rx="8" fill="#000" opacity="0.28" />
              <rect x="52" y="56" width="16" height="18" rx="4" fill="#facc15" />
              <circle cx="60" cy="65" r="2.5" fill="#1f1300" />
              <g
                className={phase === "open" ? "animate-[var(--animate-lid-open)]" : undefined}
                style={{ transformBox: "fill-box", transformOrigin: "left bottom" }}
              >
                <path d="M12 46 Q12 14 60 14 Q108 14 108 46 Z" fill={tint.body} />
                <path d="M12 46 Q12 14 60 14 Q108 14 108 46 Z" fill="#fff" opacity="0.12" />
                <rect x="10" y="42" width="100" height="8" rx="3" fill="#facc15" />
              </g>
            </svg>
          )}
        </div>

        {phase === "open" ? (
          <ul className="flex flex-wrap items-stretch justify-center gap-3" aria-live="polite">
            {rewards.map((r, i) => (
              <li
                key={r.key}
                className="min-w-24 animate-[var(--animate-reward-in)] rounded-xl border-2 border-primary bg-primary/10 px-3 py-2"
                style={{ animationDelay: `${i * 160}ms` }}
              >
                <ArtImage
                  name={r.art}
                  className="mx-auto size-8 object-contain"
                  fallback={
                    <r.icon className={cn("mx-auto size-5", tint.text)} aria-hidden="true" />
                  }
                />
                <p className="text-xl font-extrabold text-foreground">{r.value}</p>
                <p className="text-xs font-semibold text-muted-foreground">{r.label}</p>
              </li>
            ))}
          </ul>
        ) : null}

        {phase === "open" ? (
          <Button onClick={onClose}>
            <Sparkles aria-hidden="true" />
            {t("chest.great")}
          </Button>
        ) : (
          <Button disabled={phase === "shaking"} onClick={() => setPhase("shaking")}>
            {t("chest.tap")}
          </Button>
        )}
      </DialogContent>
    </Dialog>
  );
}
