import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { Check, ChevronsUpDown, LogOut, Monitor, Moon, Sun, UserRound } from "lucide-react";
import type { ReactNode } from "react";
import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useAuth } from "@/lib/auth/AuthProvider";
import { myProfileQuery } from "@/lib/data/profile";
import { LOCALES, LOCALE_NAMES } from "@/lib/i18n/locales";
import { setPreferences, useI18n } from "@/lib/i18n/preferences";
import { useSaveRegionPreferences } from "@/lib/data/profile";
import { ACCENTS, ACCENT_SWATCH, useAccent } from "@/lib/theme/accent";
import { useThemePreference } from "@/lib/theme/theme";
import { cn } from "@/lib/utils";

const themeOptions = [
  { value: "dark", icon: Moon, label: "menu.dark" },
  { value: "light", icon: Sun, label: "menu.light" },
  { value: "system", icon: Monitor, label: "menu.device" },
] as const;

function MenuGroup({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="space-y-2">
      <p className="text-[11px] font-extrabold tracking-[0.14em] text-muted-foreground uppercase">
        {label}
      </p>
      {children}
    </div>
  );
}

function ChoiceButton({
  selected,
  onClick,
  children,
}: {
  selected: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={cn(
        "flex min-h-10 items-center justify-center gap-1.5 rounded-xl border-2 px-2 text-xs font-bold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/25",
        selected
          ? "border-primary bg-primary/10 text-foreground"
          : "border-border bg-card text-muted-foreground hover:border-border-strong hover:text-foreground",
      )}
    >
      {children}
    </button>
  );
}

interface AccountMenuProps {
  variant: "sidebar" | "header";
}

/** Signed-in account summary with the sign-out action. */
export function AccountMenu({ variant }: AccountMenuProps) {
  const { user, signOut } = useAuth();
  const [signingOut, setSigningOut] = useState(false);
  const { preference, setPreference } = useThemePreference();
  const { accent, setAccent } = useAccent();
  const { t, locale } = useI18n();
  const saveRegion = useSaveRegionPreferences(user?.id ?? "");
  const profile = useQuery({ ...myProfileQuery(user?.id ?? ""), enabled: Boolean(user) });

  if (!user) return null;
  const email = user.email ?? "";
  const name = profile.data?.display_name ?? null;
  const initial = (name ?? email).trim().charAt(0).toUpperCase() || "M";

  async function handleSignOut() {
    if (signingOut) return;
    setSigningOut(true);
    try {
      const complete = await signOut();
      if (!complete) toast.message(t("menu.signedOutDevice"));
    } catch {
      toast.error(t("menu.signOutError"));
    } finally {
      setSigningOut(false);
    }
  }

  const avatar = (
    <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-accent font-display text-sm font-extrabold text-accent-foreground">
      {initial}
    </span>
  );

  return (
    <Popover>
      <PopoverTrigger
        aria-label={t("menu.account")}
        className={cn(
          "flex items-center gap-3 rounded-xl text-left transition-colors hover:bg-surface-2",
          variant === "sidebar" ? "w-full p-2 md:justify-center lg:justify-start" : "p-1",
        )}
      >
        {avatar}
        {variant === "sidebar" ? (
          <>
            <span className="hidden min-w-0 flex-1 lg:block">
              <span className="block truncate text-sm font-bold text-foreground">
                {name ?? t("menu.yourAccount")}
              </span>
              <span className="block truncate text-xs text-muted-foreground">{email}</span>
            </span>
            <ChevronsUpDown
              className="hidden size-4 text-muted-foreground lg:block"
              aria-hidden="true"
            />
          </>
        ) : null}
      </PopoverTrigger>
      <PopoverContent
        align={variant === "sidebar" ? "start" : "end"}
        side={variant === "sidebar" ? "top" : "bottom"}
        className="w-72 space-y-4 rounded-2xl p-4"
      >
        <div className="flex items-center gap-3">
          {avatar}
          <span className="min-w-0">
            <span className="block truncate text-sm font-bold text-foreground">
              {name ?? t("menu.yourAccount")}
            </span>
            <span className="block truncate text-xs text-muted-foreground">{email}</span>
          </span>
        </div>

        <Button asChild variant="soft" size="sm" className="w-full justify-start">
          <Link to="/profile">
            <UserRound aria-hidden="true" />
            {t("menu.profile")}
          </Link>
        </Button>

        <MenuGroup label={t("menu.appearance")}>
          <div className="grid grid-cols-3 gap-1.5">
            {themeOptions.map(({ value, icon: Icon, label }) => (
              <ChoiceButton
                key={value}
                selected={preference === value}
                onClick={() => setPreference(value)}
              >
                <Icon className="size-4" aria-hidden="true" />
                {t(label)}
              </ChoiceButton>
            ))}
          </div>
        </MenuGroup>

        <MenuGroup label={t("appearance.accent")}>
          <div className="flex items-center gap-2.5">
            {ACCENTS.map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => setAccent(value)}
                aria-pressed={accent === value}
                aria-label={t(`appearance.accent.${value}` as "appearance.accent.crimson")}
                title={t(`appearance.accent.${value}` as "appearance.accent.crimson")}
                style={{ backgroundColor: ACCENT_SWATCH[value] }}
                className={cn(
                  "grid size-8 place-items-center rounded-full ring-offset-2 ring-offset-popover transition-transform duration-150 hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground",
                  accent === value && "ring-2 ring-foreground",
                )}
              >
                {accent === value ? (
                  <Check className="size-4 text-white" aria-hidden="true" />
                ) : null}
              </button>
            ))}
          </div>
        </MenuGroup>

        <MenuGroup label={t("menu.language")}>
          <div className="grid grid-cols-3 gap-1.5">
            {LOCALES.map((code) => (
              <ChoiceButton
                key={code}
                selected={locale === code}
                onClick={() => {
                  setPreferences({ locale: code });
                  saveRegion.mutate({ locale: code });
                }}
              >
                {LOCALE_NAMES[code]}
              </ChoiceButton>
            ))}
          </div>
        </MenuGroup>

        <Button
          variant="outline"
          size="sm"
          className="w-full justify-start"
          disabled={signingOut}
          onClick={() => void handleSignOut()}
        >
          <LogOut aria-hidden="true" />
          {signingOut ? t("menu.signingOut") : t("menu.signOut")}
        </Button>
      </PopoverContent>
    </Popover>
  );
}
