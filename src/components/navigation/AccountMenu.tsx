import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { ChevronsUpDown, LogOut, Monitor, Moon, Sun, UserRound } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { secondaryNavigation } from "@/config/navigation";
import { useAuth } from "@/lib/auth/AuthProvider";
import { myProfileQuery } from "@/lib/data/profile";
import { LOCALES, LOCALE_NAMES, parseLocale } from "@/lib/i18n/locales";
import { setPreferences, useI18n } from "@/lib/i18n/preferences";
import { useSaveRegionPreferences } from "@/lib/data/profile";
import { parsePreference, useThemePreference } from "@/lib/theme/theme";
import { cn } from "@/lib/utils";

interface AccountMenuProps {
  variant: "sidebar" | "header";
}

/** Signed-in account summary with the sign-out action. */
export function AccountMenu({ variant }: AccountMenuProps) {
  const { user, signOut } = useAuth();
  const [signingOut, setSigningOut] = useState(false);
  const { preference, setPreference } = useThemePreference();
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
    <DropdownMenu>
      <DropdownMenuTrigger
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
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align={variant === "sidebar" ? "start" : "end"}
        side={variant === "sidebar" ? "top" : "bottom"}
        className="w-60 rounded-xl"
      >
        <DropdownMenuLabel className="font-normal">
          <span className="block truncate text-sm font-bold text-foreground">
            {name ?? t("menu.yourAccount")}
          </span>
          <span className="block truncate text-xs text-muted-foreground">{email}</span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild className="cursor-pointer gap-2 font-semibold">
          <Link to="/profile">
            <UserRound className="size-4" aria-hidden="true" />
            {t("menu.profile")}
          </Link>
        </DropdownMenuItem>
        {secondaryNavigation.map(({ to, titleKey, icon: Icon }) => (
          <DropdownMenuItem key={to} asChild className="cursor-pointer gap-2 font-semibold">
            <Link to={to}>
              <Icon className="size-4" aria-hidden="true" />
              {t(titleKey)}
            </Link>
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator />
        <DropdownMenuLabel className="text-xs font-semibold text-muted-foreground">
          {t("menu.appearance")}
        </DropdownMenuLabel>
        <DropdownMenuRadioGroup
          value={preference}
          onValueChange={(value) => setPreference(parsePreference(value))}
        >
          <DropdownMenuRadioItem value="dark" className="cursor-pointer gap-2 font-semibold">
            <Moon className="size-4" aria-hidden="true" />
            {t("menu.dark")}
          </DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="light" className="cursor-pointer gap-2 font-semibold">
            <Sun className="size-4" aria-hidden="true" />
            {t("menu.light")}
          </DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="system" className="cursor-pointer gap-2 font-semibold">
            <Monitor className="size-4" aria-hidden="true" />
            {t("menu.device")}
          </DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
        <DropdownMenuSeparator />
        <DropdownMenuLabel className="text-xs font-semibold text-muted-foreground">
          {t("menu.language")}
        </DropdownMenuLabel>
        <DropdownMenuRadioGroup
          value={locale}
          onValueChange={(value) => {
            const next = parseLocale(value);
            if (!next) return;
            setPreferences({ locale: next });
            saveRegion.mutate({ locale: next });
          }}
        >
          {LOCALES.map((code) => (
            <DropdownMenuRadioItem key={code} value={code} className="cursor-pointer font-semibold">
              {LOCALE_NAMES[code]}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          disabled={signingOut}
          onSelect={(event) => {
            event.preventDefault();
            void handleSignOut();
          }}
          className="cursor-pointer gap-2 font-semibold"
        >
          <LogOut className="size-4" aria-hidden="true" />
          {signingOut ? t("menu.signingOut") : t("menu.signOut")}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
