import { zodResolver } from "@hookform/resolvers/zod";
import { createFileRoute, Link, redirect, useNavigate } from "@tanstack/react-router";
import { MailCheck, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";

import { AuthField } from "@/components/auth/AuthField";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { FormAlert } from "@/components/auth/FormAlert";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { friendlyAuthError, isAlreadyRegistered } from "@/lib/auth/errors";
import { DEFAULT_AFTER_LOGIN } from "@/lib/auth/redirect";
import { rememberInviteFromUrl } from "@/lib/data/invites";
import { useI18n } from "@/lib/i18n/preferences";
import { PASSWORD_MIN_LENGTH, signupSchema, type SignupValues } from "@/lib/auth/validation";

export const Route = createFileRoute("/signup")({
  ssr: false,
  beforeLoad: async () => {
    const { data } = await supabase.auth.getSession();
    if (data.session) throw redirect({ to: "/dashboard", replace: true });
  },
  head: () => ({
    meta: [
      { title: "Create your account — Mentalist" },
      {
        name: "description",
        content: "Create a free Mentalist account to build Memory Palaces and train your memory.",
      },
      { property: "og:title", content: "Create your account — Mentalist" },
      {
        property: "og:description",
        content: "Start making your memory extraordinary with Memory Palaces and playful practice.",
      },
    ],
  }),
  component: SignupPage,
});

function SignupPage() {
  const { t, tk } = useI18n();
  const navigate = useNavigate();
  useEffect(() => rememberInviteFromUrl(window.location.search), []);
  const [formError, setFormError] = useState<string | null>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignupValues>({ resolver: zodResolver(signupSchema), mode: "onTouched" });

  const onSubmit = handleSubmit(async ({ displayName, email, password }) => {
    setFormError(null);
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/login`,
          data: { display_name: displayName },
        },
      });
      // Same confirmation screen whether or not the email was already registered (no account enumeration).
      if (error && !isAlreadyRegistered(error)) {
        setFormError(friendlyAuthError(error));
        return;
      }
      if (data.session) {
        await navigate({ to: DEFAULT_AFTER_LOGIN, replace: true });
        return;
      }
      setSentTo(email);
    } catch (error) {
      setFormError(friendlyAuthError(error));
    }
  });

  if (sentTo) {
    return (
      <AuthLayout
        icon={MailCheck}
        title={t("auth.checkInbox")}
        description={
          <>
            {t("auth.sentBefore")} <strong className="font-bold text-foreground">{sentTo}</strong>{" "}
            {t("auth.sentAfter")}
          </>
        }
        footer={
          <>
            {t("auth.alreadyConfirmed")}{" "}
            <Link to="/login" className="font-bold text-primary hover:underline">
              {t("auth.signInLink")}
            </Link>
          </>
        }
      >
        <FormAlert tone="success">{t("auth.spam")}</FormAlert>
        <Button variant="outline" className="mt-5 w-full" onClick={() => setSentTo(null)}>
          {t("auth.differentEmail")}
        </Button>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      icon={Sparkles}
      title={t("auth.signup.title")}
      description={t("auth.signup.text")}
      footer={
        <>
          {t("auth.haveAccount")}{" "}
          <Link to="/login" className="font-bold text-primary hover:underline">
            {t("auth.signInLink")}
          </Link>
        </>
      }
    >
      <form onSubmit={onSubmit} noValidate className="space-y-5">
        {formError ? <FormAlert tone="error">{tk(formError)}</FormAlert> : null}
        <AuthField
          label={t("auth.displayName")}
          autoComplete="nickname"
          autoCapitalize="words"
          maxLength={50}
          placeholder={t("auth.namePlaceholder")}
          error={errors.displayName?.message}
          {...register("displayName")}
        />
        <AuthField
          label={t("auth.email")}
          type="email"
          autoComplete="email"
          inputMode="email"
          autoCapitalize="none"
          spellCheck={false}
          placeholder="you@example.com"
          error={errors.email?.message}
          {...register("email")}
        />
        <AuthField
          label={t("auth.password")}
          type="password"
          autoComplete="new-password"
          hint={t("auth.passwordHint", { min: PASSWORD_MIN_LENGTH })}
          error={errors.password?.message}
          {...register("password")}
        />
        <AuthField
          label={t("auth.confirmPassword")}
          type="password"
          autoComplete="new-password"
          error={errors.confirmPassword?.message}
          {...register("confirmPassword")}
        />
        <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? t("auth.creating") : t("auth.create")}
        </Button>
        <p className="text-center text-[13px] text-muted-foreground">
          {t("legal.agreePrefix")}
          <Link to="/terms" className="font-bold text-primary hover:underline">
            {t("legal.terms")}
          </Link>
          {t("legal.and")}
          <Link to="/privacy" className="font-bold text-primary hover:underline">
            {t("legal.privacy")}
          </Link>
          {t("legal.agreeSuffix")}
        </p>
      </form>
    </AuthLayout>
  );
}
