import { zodResolver } from "@hookform/resolvers/zod";
import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Globe, Mail, Save, UserRound } from "lucide-react";
import { useId, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { AuthField } from "@/components/auth/AuthField";
import { FormAlert } from "@/components/auth/FormAlert";
import { PageHeader } from "@/components/common/PageHeader";
import { PageError, PageLoading } from "@/components/common/PageStatus";
import { Button } from "@/components/ui/button";
import { useSessionUser } from "@/lib/auth/use-session-user";
import { friendlyDataError } from "@/lib/data/errors";
import {
  myProfileQuery,
  useSaveRegionPreferences,
  useUpdateProfile,
  type MyProfile,
} from "@/lib/data/profile";
import { formatShortDate } from "@/lib/data/stats";
import { LOCALES, LOCALE_NAMES, parseLocale } from "@/lib/i18n/locales";
import { setPreferences, useI18n } from "@/lib/i18n/preferences";
import {
  COUNTRIES,
  CURRENCIES,
  countryName,
  currencyForCountry,
  parseCountry,
  parseCurrency,
} from "@/lib/i18n/region";
import { currencySymbol, formattingLocale } from "@/lib/i18n/format";
import {
  isValidTimeZone,
  profileSchema,
  type ProfileFormInput,
  type ProfileValues,
} from "@/lib/data/validation";

export const Route = createFileRoute("/_authenticated/profile")({
  head: () => ({
    meta: [
      { title: "Your profile — Mentalist" },
      { name: "description", content: "Update your Mentalist display name and time zone." },
      { property: "og:title", content: "Your profile — Mentalist" },
      {
        property: "og:description",
        content: "Manage how Mentalist greets you and counts your practice days.",
      },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(myProfileQuery(context.user.id)),
  pendingComponent: PageLoading,
  errorComponent: PageError,
  component: ProfilePage,
});

const selectClass =
  "h-12 w-full rounded-xl border-2 border-border bg-card px-4 text-base text-foreground transition-colors hover:border-border-strong focus-visible:border-primary focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/15 aria-[invalid=true]:border-destructive disabled:opacity-60";

function allTimeZones(current: string): string[] {
  let zones: string[] = [];
  try {
    zones = Intl.supportedValuesOf("timeZone");
  } catch {
    zones = [];
  }
  const set = new Set(["UTC", ...zones]);
  if (current) set.add(current);
  return [...set].sort((a, b) => (a === "UTC" ? -1 : b === "UTC" ? 1 : a.localeCompare(b)));
}

function deviceTimeZone(): string | null {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    return isValidTimeZone(tz) ? tz : null;
  } catch {
    return null;
  }
}

function ProfilePage() {
  const { t } = useI18n();
  const user = useSessionUser();
  const { data: profile } = useSuspenseQuery(myProfileQuery(user.id));

  return (
    <div className="space-y-8 md:space-y-10">
      <PageHeader
        eyebrow={t("profile.eyebrow")}
        title={t("profile.title")}
        icon={UserRound}
        description={t("profile.description")}
      />
      {profile ? (
        <ProfileForm profile={profile} email={user.email ?? ""} />
      ) : (
        <FormAlert tone="error">{t("profile.missing")}</FormAlert>
      )}
    </div>
  );
}

function ProfileForm({ profile, email }: { profile: MyProfile; email: string }) {
  const { t, tk, locale, country } = useI18n();
  const update = useUpdateProfile(profile.id);
  const [formError, setFormError] = useState<string | null>(null);
  const timezoneId = useId();
  const zones = useMemo(() => allTimeZones(profile.timezone), [profile.timezone]);
  const device = useMemo(deviceTimeZone, []);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors, isDirty },
  } = useForm<ProfileFormInput, unknown, ProfileValues>({
    resolver: zodResolver(profileSchema),
    mode: "onTouched",
    defaultValues: { displayName: profile.display_name ?? "", timezone: profile.timezone },
  });
  const timezone = watch("timezone");

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    try {
      const saved = await update.mutateAsync(values);
      reset({ displayName: saved.display_name ?? "", timezone: saved.timezone });
      toast.success(t("profile.saved"));
    } catch (error) {
      setFormError(
        friendlyDataError(error, { invalid: "Check your name and time zone, then try again." }),
      );
    }
  });

  return (
    <div className="grid gap-5 lg:grid-cols-5">
      <form onSubmit={onSubmit} noValidate className="panel space-y-5 p-5 md:p-6 lg:col-span-3">
        <h2 className="text-lg font-extrabold text-foreground">{t("profile.details")}</h2>
        {formError ? <FormAlert tone="error">{tk(formError)}</FormAlert> : null}
        <AuthField
          label={t("profile.displayName")}
          autoComplete="nickname"
          maxLength={60}
          error={errors.displayName?.message}
          hint={t("profile.displayNameHint")}
          {...register("displayName")}
        />
        <div className="space-y-2">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <label htmlFor={timezoneId} className="text-sm font-bold text-foreground">
              {t("profile.timeZone")}
            </label>
            {device && device !== timezone ? (
              <button
                type="button"
                onClick={() =>
                  setValue("timezone", device, { shouldDirty: true, shouldValidate: true })
                }
                className="text-[13px] font-bold text-primary hover:underline"
              >
                {t("profile.useDevice", { zone: device })}
              </button>
            ) : null}
          </div>
          <select
            id={timezoneId}
            className={selectClass}
            aria-invalid={errors.timezone ? true : undefined}
            aria-describedby={`${timezoneId}-hint`}
            {...register("timezone")}
          >
            {zones.map((z) => (
              <option key={z} value={z}>
                {z.replaceAll("_", " ")}
              </option>
            ))}
          </select>
          {errors.timezone ? (
            <p className="text-[13px] font-semibold text-destructive">{errors.timezone.message}</p>
          ) : (
            <p id={`${timezoneId}-hint`} className="text-[13px] text-muted-foreground">
              {t("profile.timeZoneHint")}
            </p>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-3 pt-1">
          <Button type="submit" disabled={!isDirty || update.isPending}>
            <Save aria-hidden="true" />
            {update.isPending ? t("profile.saving") : t("profile.save")}
          </Button>
          {isDirty && !update.isPending ? (
            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                setFormError(null);
                reset();
              }}
            >
              {t("profile.discard")}
            </Button>
          ) : null}
        </div>
      </form>

      <section aria-labelledby="account-info" className="panel space-y-4 p-5 md:p-6 lg:col-span-2">
        <h2 id="account-info" className="text-lg font-extrabold text-foreground">
          {t("profile.account")}
        </h2>
        <dl className="space-y-4 text-sm">
          <div className="flex items-start gap-3">
            <Mail className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            <div className="min-w-0">
              <dt className="font-bold text-foreground">{t("auth.email")}</dt>
              <dd className="truncate text-muted-foreground">{email || "—"}</dd>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Globe className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            <div>
              <dt className="font-bold text-foreground">{t("profile.memberSince")}</dt>
              <dd className="text-muted-foreground">
                {formatShortDate(
                  profile.created_at,
                  profile.timezone,
                  undefined,
                  formattingLocale(locale, country),
                )}
              </dd>
            </div>
          </div>
        </dl>
        <p className="rounded-xl bg-surface-2 px-3 py-2.5 text-[13px] text-muted-foreground">
          {t("profile.emailNote")}
        </p>
      </section>

      <RegionSettings profile={profile} />
    </div>
  );
}

/** Language, country and currency: three independent settings that apply instantly. */
function RegionSettings({ profile }: { profile: MyProfile }) {
  const { t, locale, country, currency } = useI18n();
  const save = useSaveRegionPreferences(profile.id);
  const ids = { language: useId(), country: useId(), currency: useId() };
  const suggested = currencyForCountry(country);
  const countries = useMemo(() => {
    const codes = new Set<string>(COUNTRIES);
    if (country) codes.add(country);
    return [...codes]
      .map((code) => ({ code, name: countryName(code, locale) }))
      .sort((a, b) => a.name.localeCompare(b.name, locale));
  }, [country, locale]);

  // Applies on this device immediately, then saves to the account; a failed save is reported.
  const apply = (patch: Parameters<typeof setPreferences>[0]) => {
    setPreferences(patch);
    save.mutate(patch as Parameters<typeof save.mutate>[0], {
      onSuccess: () => toast.success(t("region.saved")),
      onError: () => toast.error(t("region.saveError")),
    });
  };

  return (
    <section aria-labelledby="region-settings" className="panel space-y-5 p-5 md:p-6 lg:col-span-5">
      <h2 id="region-settings" className="text-lg font-extrabold text-foreground">
        {t("region.title")}
      </h2>
      <div className="grid gap-5 md:grid-cols-3">
        <div className="min-w-0 space-y-2">
          <label htmlFor={ids.language} className="text-sm font-bold text-foreground">
            {t("region.language")}
          </label>
          <select
            id={ids.language}
            className={selectClass}
            value={locale}
            onChange={(e) => {
              const next = parseLocale(e.target.value);
              if (next) apply({ locale: next });
            }}
          >
            {LOCALES.map((code) => (
              <option key={code} value={code}>
                {LOCALE_NAMES[code]}
              </option>
            ))}
          </select>
          <p className="text-[13px] text-muted-foreground">{t("region.languageHint")}</p>
        </div>

        <div className="min-w-0 space-y-2">
          <label htmlFor={ids.country} className="text-sm font-bold text-foreground">
            {t("region.country")}
          </label>
          <select
            id={ids.country}
            className={selectClass}
            value={country ?? ""}
            onChange={(e) => {
              const next = parseCountry(e.target.value);
              // Changing country re-suggests the currency unless one was chosen explicitly.
              apply({ country: next });
            }}
          >
            <option value="">{t("region.countryNone")}</option>
            {countries.map(({ code, name }) => (
              <option key={code} value={code}>
                {name}
              </option>
            ))}
          </select>
          <p className="text-[13px] text-muted-foreground">{t("region.countryHint")}</p>
        </div>

        <div className="min-w-0 space-y-2">
          <label htmlFor={ids.currency} className="text-sm font-bold text-foreground">
            {t("region.currency")}
          </label>
          <select
            id={ids.currency}
            className={selectClass}
            value={currency}
            onChange={(e) => {
              const next = parseCurrency(e.target.value);
              if (next) apply({ currency: next });
            }}
          >
            {CURRENCIES.map((code) => (
              <option key={code} value={code}>
                {code} ({currencySymbol(code, locale, country)})
                {code === suggested ? ` · ${t("region.currencyAuto")}` : ""}
              </option>
            ))}
          </select>
          <p className="text-[13px] text-muted-foreground">{t("region.currencyHint")}</p>
        </div>
      </div>
    </section>
  );
}
