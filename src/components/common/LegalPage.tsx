import { Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";

import { LanguageSelect } from "@/components/common/LanguageSelect";
import { BrandGlyph } from "@/components/navigation/BrandMark";
import { LEGAL } from "@/lib/i18n/legal";
import { useI18n } from "@/lib/i18n/preferences";

/** Standalone page (no app navigation) for the Terms of Use and the Privacy Policy. */
export function LegalPage({ kind }: { kind: "terms" | "privacy" }) {
  const { t, locale } = useI18n();
  const texts = LEGAL[locale];
  const doc = texts[kind];

  return (
    <div className="min-h-dvh bg-background px-4 py-6 sm:px-8">
      <div className="mx-auto flex max-w-2xl items-center justify-between gap-3">
        <Link
          to="/login"
          className="flex items-center gap-2.5 rounded-xl font-display text-xl font-extrabold tracking-tight text-foreground focus-visible:outline-offset-4"
        >
          <BrandGlyph />
          Mentalist
        </Link>
        <LanguageSelect />
      </div>
      <main id="main-content" className="mx-auto max-w-2xl py-8">
        <article className="panel animate-rise space-y-6 p-6 sm:p-8">
          <header className="space-y-2">
            <h1 className="text-[1.75rem] font-extrabold leading-tight text-foreground">
              {doc.title}
            </h1>
            <p className="text-sm text-muted-foreground">{texts.updated}</p>
            <p className="text-[15px] leading-relaxed text-muted-foreground">{doc.intro}</p>
          </header>
          <p
            role="note"
            className="rounded-xl border border-sun bg-sun/30 px-4 py-3 text-sm leading-relaxed text-foreground"
          >
            {texts.draft}
          </p>
          {doc.sections.map((section) => (
            <section key={section.heading} className="space-y-2">
              <h2 className="text-lg font-extrabold text-foreground">{section.heading}</h2>
              {section.paragraphs.map((paragraph) => (
                <p key={paragraph} className="text-[15px] leading-relaxed text-muted-foreground">
                  {paragraph}
                </p>
              ))}
            </section>
          ))}
        </article>
        <p className="mt-6 text-center text-sm">
          <Link
            to="/login"
            className="inline-flex items-center gap-1.5 font-bold text-primary hover:underline"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            {t("legal.back")}
          </Link>
        </p>
      </main>
    </div>
  );
}
