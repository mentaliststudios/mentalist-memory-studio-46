import { Link } from "@tanstack/react-router";
import {
  Brain,
  Coins,
  Dumbbell,
  Eye,
  Gauge,
  Landmark,
  Route,
  Trophy,
  Users,
  Zap,
} from "lucide-react";

import { ArtImage } from "@/components/common/ArtImage";
import { Mascot } from "@/components/common/Mascot";
import { LanguageSelect } from "@/components/common/LanguageSelect";
import { BrandGlyph } from "@/components/navigation/BrandMark";
import { Button } from "@/components/ui/button";
import { techniques } from "@/config/techniques";
import { techniqueText } from "@/lib/i18n/content";
import { useI18n } from "@/lib/i18n/preferences";

const PILLARS = [
  { icon: Landmark, title: "lp.p1.title", text: "lp.p1.text" },
  { icon: Brain, title: "lp.p2.title", text: "lp.p2.text" },
  { icon: Dumbbell, title: "lp.p3.title", text: "lp.p3.text" },
] as const;

const FEATURES = [
  { icon: Dumbbell, key: "games" },
  { icon: Zap, key: "daily" },
  { icon: Route, key: "trails" },
  { icon: Gauge, key: "iq" },
  { icon: Eye, key: "skills" },
  { icon: Trophy, key: "rank" },
  { icon: Users, key: "friends" },
  { icon: Coins, key: "rewards" },
] as const;

const STEPS = [
  { title: "lp.s1.title", text: "lp.s1.text" },
  { title: "lp.s2.title", text: "lp.s2.text" },
  { title: "lp.s3.title", text: "lp.s3.text" },
] as const;

/** Public home page for visitors who are not signed in. */
export function Landing() {
  const { t, tt } = useI18n();

  return (
    <div className="min-h-dvh bg-background">
      <header className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-5 sm:px-8">
        <span className="flex items-center gap-2.5 font-display text-xl font-extrabold tracking-tight text-foreground">
          <BrandGlyph />
          Mentalist
        </span>
        <div className="flex items-center gap-2">
          <LanguageSelect />
          <Button asChild variant="outline" size="sm">
            <Link to="/login">{t("lp.signIn")}</Link>
          </Button>
        </div>
      </header>

      <main id="main-content">
        <section className="mx-auto max-w-5xl px-4 pb-14 pt-10 text-center sm:px-8 sm:pt-16">
          <ArtImage
            name="hero-palace"
            className="animate-rise mx-auto mb-4 w-full max-w-[400px] drop-shadow-[0_0_40px_rgba(255,40,60,0.25)]"
            fallback={
              <Mascot mood="cheer" className="animate-rise mx-auto mb-4 size-24 sm:size-28" />
            }
          />
          <p className="animate-rise text-sm font-bold uppercase tracking-widest text-primary">
            {t("lp.eyebrow")}
          </p>
          <h1 className="animate-rise mx-auto mt-4 max-w-3xl font-display text-4xl font-extrabold leading-tight text-foreground sm:text-6xl">
            {t("auth.headline")} <span className="text-primary">{t("auth.headlineAccent")}</span>
          </h1>
          <p className="animate-rise mx-auto mt-5 max-w-xl text-lg leading-relaxed text-muted-foreground">
            {t("lp.sub")}
          </p>
          <div className="animate-rise mt-8 flex flex-wrap justify-center gap-3">
            <Button asChild size="lg">
              <Link to="/signup">{t("lp.cta")}</Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link to="/login">{t("lp.signIn")}</Link>
            </Button>
          </div>
        </section>

        <ArtImage name="divider-neon" className="mx-auto w-full max-w-md px-4" fallback={null} />

        <section aria-labelledby="lp-why" className="mx-auto max-w-5xl px-4 py-10 sm:px-8">
          <h2 id="lp-why" className="sr-only">
            {t("lp.whyTitle")}
          </h2>
          <ul className="grid gap-4 md:grid-cols-3">
            {PILLARS.map(({ icon: Icon, title, text }) => (
              <li key={title} className="panel space-y-3 p-6">
                <Icon className="size-7 text-primary" aria-hidden="true" />
                <h3 className="text-lg font-extrabold text-foreground">{t(title)}</h3>
                <p className="text-[15px] leading-relaxed text-muted-foreground">{t(text)}</p>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="lp-methods" className="mx-auto max-w-5xl px-4 py-10 sm:px-8">
          <h2 id="lp-methods" className="text-2xl font-extrabold text-foreground sm:text-3xl">
            {t("lp.methodsTitle")}
          </h2>
          <p className="mt-2 max-w-2xl text-muted-foreground">{t("lp.methodsText")}</p>
          <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {techniques.map((technique) => {
              const text = techniqueText(tt, technique);
              const Icon = technique.icon;
              return (
                <li key={technique.id} className="panel flex items-center gap-3 p-4">
                  <Icon className="size-6 shrink-0 text-primary" aria-hidden="true" />
                  <span className="text-sm font-bold text-foreground">{text.name}</span>
                </li>
              );
            })}
          </ul>
        </section>

        <section aria-labelledby="lp-all" className="mx-auto max-w-5xl px-4 py-10 sm:px-8">
          <h2 id="lp-all" className="text-2xl font-extrabold text-foreground sm:text-3xl">
            {t("lp.allTitle")}
          </h2>
          <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map(({ icon: Icon, key }) => (
              <li key={key} className="panel space-y-2 p-4">
                <Icon className="size-6 text-primary" aria-hidden="true" />
                <h3 className="font-extrabold text-foreground">
                  {t(`lp.f.${key}.title` as "lp.f.games.title")}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {t(`lp.f.${key}.text` as "lp.f.games.text")}
                </p>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="lp-how" className="mx-auto max-w-5xl px-4 py-10 sm:px-8">
          <h2 id="lp-how" className="text-2xl font-extrabold text-foreground sm:text-3xl">
            {t("lp.howTitle")}
          </h2>
          <ol className="mt-6 grid gap-4 md:grid-cols-3">
            {STEPS.map(({ title, text }, index) => (
              <li key={title} className="panel space-y-2 p-6">
                <span
                  aria-hidden="true"
                  className="font-display text-3xl font-extrabold text-primary"
                >
                  {index + 1}
                </span>
                <h3 className="text-lg font-extrabold text-foreground">{t(title)}</h3>
                <p className="text-[15px] leading-relaxed text-muted-foreground">{t(text)}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="mx-auto max-w-3xl px-4 py-14 text-center sm:px-8">
          <h2 className="text-2xl font-extrabold text-foreground sm:text-3xl">
            {t("lp.finalTitle")}
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-muted-foreground">{t("lp.finalText")}</p>
          <Button asChild size="lg" className="mt-6">
            <Link to="/signup">{t("lp.cta")}</Link>
          </Button>
          <p className="mt-3 text-sm text-muted-foreground">{t("auth.private")}</p>
        </section>
      </main>

      <footer className="border-t border-border px-4 py-6 text-center text-sm text-muted-foreground sm:px-8">
        <nav aria-label="Legal" className="flex flex-wrap justify-center gap-x-5 gap-y-1">
          <Link to="/terms" className="font-semibold hover:text-foreground hover:underline">
            {t("legal.terms")}
          </Link>
          <Link to="/privacy" className="font-semibold hover:text-foreground hover:underline">
            {t("legal.privacy")}
          </Link>
        </nav>
      </footer>
    </div>
  );
}
