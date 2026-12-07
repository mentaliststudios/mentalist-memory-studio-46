import { useEffect } from "react";

import { MESSAGES, type MessageKey } from "@/lib/i18n";
import { LOCALES } from "@/lib/i18n/locales";
import { useI18n } from "@/lib/i18n/preferences";

const SUFFIX = " — Mentalist";
const NAMES = [
  "assistant",
  "reset",
  "techniques",
  "training",
  "signup",
  "newpass",
  "method",
  "login",
  "palaces",
  "palace",
  "progress",
  "profile",
  "dashboard",
  "terms",
  "privacy",
] as const;

/** Browser tab titles are set per route in English; this shows them in the active language. */
export function TitleTranslator() {
  const { t } = useI18n();

  useEffect(() => {
    const apply = () => {
      if (!document.title.endsWith(SUFFIX)) return;
      const name = document.title.slice(0, -SUFFIX.length);
      const id = NAMES.find((n) =>
        LOCALES.some((l) => (MESSAGES[l] as Record<string, string>)[`title.${n}`] === name),
      );
      if (!id) return;
      const next = `${t(`title.${id}` as MessageKey)}${SUFFIX}`;
      if (document.title !== next) document.title = next;
    };
    apply();
    const el = document.querySelector("title");
    if (!el) return;
    const observer = new MutationObserver(apply);
    observer.observe(el, { childList: true, characterData: true, subtree: true });
    return () => observer.disconnect();
  }, [t]);

  return null;
}
