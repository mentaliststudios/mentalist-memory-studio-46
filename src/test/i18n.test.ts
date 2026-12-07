import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { MESSAGES, translate, translateKnown, translateLoose, translatePlural } from "@/lib/i18n";
import { majorSystemText, practicePairs, recallFacts } from "@/lib/i18n/content";
import { LEGAL } from "@/lib/i18n/legal";
import { PAIR_POOL } from "@/lib/lessons/association";
import { majorDigits } from "@/lib/lessons/majorSystem";
import { RECALL_FACTS } from "@/lib/lessons/recall";
import { formatMoney } from "@/lib/i18n/format";
import { matchBrowserLocale, parseLocale, regionFromLanguageTags } from "@/lib/i18n/locales";
import {
  adoptProfilePreferences,
  getExplicitPreferences,
  getPreferences,
  resetPreferencesForTests,
  setDetectedCountry,
  setPreferences,
} from "@/lib/i18n/preferences";
import { BILLING_CURRENCIES, PLAN_PRICES, resolveBilling } from "@/lib/i18n/pricing";
import { currencyForCountry } from "@/lib/i18n/region";
import { NO_PREFERENCES, resolvePreferences } from "@/lib/i18n/resolve";
import { AUTH_MESSAGES } from "@/lib/auth/errors";

const nbsp = (s: string) => s.replace(/[  ]/g, " ");

function browser(languages: string[]) {
  vi.spyOn(navigator, "languages", "get").mockReturnValue(languages);
  vi.spyOn(navigator, "language", "get").mockReturnValue(languages[0] ?? "");
}

beforeEach(() => {
  localStorage.clear();
  resetPreferencesForTests();
});
afterEach(() => vi.restoreAllMocks());

describe("language and currency resolution (scenarios 1-4, 6, 7)", () => {
  it.each([
    ["1 United States", ["en-US"], "en", "US", "USD"],
    ["2 United Kingdom", ["en-GB"], "en", "GB", "GBP"],
    ["3 Spain", ["es-ES"], "es", "ES", "EUR"],
    ["4 Brazil", ["pt-BR"], "pt", "BR", "BRL"],
  ])("%s", (_name, languages, locale, country, currency) => {
    const p = resolvePreferences(NO_PREFERENCES, languages);
    expect(p).toEqual({ locale, country, currency });
  });

  it("6 unsupported browser language falls back to English", () => {
    expect(resolvePreferences(NO_PREFERENCES, ["ja-JP"]).locale).toBe("en");
    expect(resolvePreferences(NO_PREFERENCES, []).locale).toBe("en");
  });

  it("7 works with no country information", () => {
    const p = resolvePreferences(NO_PREFERENCES, ["en"]);
    expect(p).toEqual({ locale: "en", country: null, currency: "USD" });
  });

  it("language and country are independent", () => {
    // Lives in Spain, prefers English, still sees EUR.
    const es = resolvePreferences({ locale: "en", country: "ES", currency: null }, ["es-ES"]);
    expect(es).toMatchObject({ locale: "en", currency: "EUR" });
    // Lives in the UK, prefers Spanish.
    const gb = resolvePreferences({ locale: "es", country: "GB", currency: null }, ["en-GB"]);
    expect(gb).toMatchObject({ locale: "es", currency: "GBP" });
    // Explicit currency beats the country suggestion.
    expect(resolvePreferences({ locale: null, country: "BR", currency: "USD" }, []).currency).toBe(
      "USD",
    );
  });

  it("uses the country's language only when the browser has no supported one", () => {
    expect(resolvePreferences({ ...NO_PREFERENCES, country: "BR" }, ["ja"]).locale).toBe("pt");
    expect(resolvePreferences({ ...NO_PREFERENCES, country: "BR" }, ["en-US"]).locale).toBe("en");
  });

  it("euro-area countries map to EUR, others to USD", () => {
    for (const c of ["DE", "FR", "ES", "PT", "IT", "BG"]) expect(currencyForCountry(c)).toBe("EUR");
    expect(currencyForCountry("JP")).toBe("USD");
  });

  it("parses language tags", () => {
    expect(parseLocale("pt-BR")).toBe("pt");
    expect(parseLocale("fr")).toBeNull();
    expect(matchBrowserLocale(["fr-FR", "es-MX", "en"])).toBe("es");
    expect(regionFromLanguageTags(["en", "pt-br"])).toBe("BR");
    expect(regionFromLanguageTags(["en"])).toBeNull();
  });
});

describe("persistence (scenarios 5 and 8)", () => {
  it("5 a manual choice survives a refresh and beats the browser language", () => {
    browser(["es-ES"]);
    expect(getPreferences().locale).toBe("es");
    setPreferences({ locale: "en" });
    expect(getPreferences().locale).toBe("en");

    resetPreferencesForTests(); // simulates a page refresh: only localStorage remains
    expect(getPreferences().locale).toBe("en");
    expect(document.documentElement.lang).toBe("en");
  });

  it("works when storage is blocked", () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    browser(["en"]);
    expect(() => setPreferences({ locale: "pt" })).not.toThrow();
    expect(getPreferences().locale).toBe("pt");
  });

  it("8 profile choices win after sign-in; local-only choices are pushed to the profile", () => {
    browser(["en-US"]);
    setPreferences({ locale: "en" });
    // Profile already has Spanish + EUR from another device.
    const push = adoptProfilePreferences({ locale: "es", country: "ES", currency: "EUR" });
    expect(push).toEqual({});
    expect(getPreferences()).toEqual({ locale: "es", country: "ES", currency: "EUR" });
    expect(getExplicitPreferences().locale).toBe("es");

    // New account with nothing saved: this device's choice is offered for saving.
    localStorage.clear();
    resetPreferencesForTests();
    setPreferences({ locale: "pt", currency: "BRL" });
    expect(adoptProfilePreferences({ locale: null, country: null, currency: null })).toEqual({
      locale: "pt",
      currency: "BRL",
    });
  });
});

describe("currency formatting (scenario 9)", () => {
  it("uses each market's symbol, separators and placement", () => {
    expect(formatMoney(9.99, "USD", "en", "US")).toBe("$9.99");
    expect(formatMoney(7.99, "GBP", "en", "GB")).toBe("£7.99");
    expect(nbsp(formatMoney(8.99, "EUR", "es", "ES"))).toBe("8,99 €");
    expect(nbsp(formatMoney(29.9, "BRL", "pt", "BR"))).toBe("R$ 29,90");
  });
  it("never converts: same amount, different currency, only formatting changes", () => {
    expect(formatMoney(10, "EUR", "en", "US")).toContain("10.00");
  });
});

describe("pricing configuration", () => {
  it("has no invented prices and no claimed billing currency", () => {
    expect(PLAN_PRICES).toEqual({});
    expect(BILLING_CURRENCIES).toEqual([]);
    expect(resolveBilling("EUR")).toEqual({
      displayCurrency: "EUR",
      billingCurrency: null,
      price: null,
      chargedInDifferentCurrency: false,
    });
  });
});

describe("content translations", () => {
  it("es and pt translate the same content keys", async () => {
    const { CONTENT } = await import("@/lib/i18n");
    expect(Object.keys(CONTENT.es).sort()).toEqual(Object.keys(CONTENT.pt).sort());
    expect(translatePlural("pt", "unit.session", 2)).toBe("2 sessões");
    expect(translateLoose("es", "tech.chunking.name", "Chunking")).toBe("Agrupación (chunking)");
    expect(translateLoose("pt", "tech.unknown.name", "Fallback")).toBe("Fallback");
  });
});

describe("detected country", () => {
  beforeEach(() => resetPreferencesForTests());

  it("fills country and currency when nothing was chosen, and ignores invalid codes", () => {
    setDetectedCountry("xx1");
    expect(getPreferences().country).toBeNull();
    setDetectedCountry("br");
    expect(getPreferences()).toMatchObject({ country: "BR", currency: "BRL" });
  });

  it("never overrides an explicit choice", () => {
    setPreferences({ country: "GB" });
    setDetectedCountry("BR");
    expect(getPreferences()).toMatchObject({ country: "GB", currency: "GBP" });
  });
});

describe("legal texts", () => {
  it.each(["es", "pt"] as const)("%s mirrors the English structure", (code) => {
    for (const kind of ["terms", "privacy"] as const) {
      const en = LEGAL.en[kind];
      const doc = LEGAL[code][kind];
      expect(doc.sections.map((s) => s.paragraphs.length)).toEqual(
        en.sections.map((s) => s.paragraphs.length),
      );
      expect(doc.title.trim()).not.toBe("");
    }
  });
});

describe("custom practice content", () => {
  it.each(["es", "pt"] as const)("%s has complete, consistent practice content", (code) => {
    const tt = (key: string, fallback: string) => translateLoose(code, key, fallback);
    const pairs = practicePairs(tt);
    expect(pairs).toHaveLength(PAIR_POOL.length);
    for (const pair of pairs) expect(pair.cue && pair.partner).toBeTruthy();
    const facts = recallFacts(tt);
    expect(facts).toHaveLength(RECALL_FACTS.length);
    for (const fact of facts) expect(fact.question && fact.answer).toBeTruthy();
    const { sounds, words } = majorSystemText(tt);
    expect(Object.keys(sounds)).toHaveLength(10);
    expect(words.length).toBeGreaterThanOrEqual(6);
    // Digits must match the sounds the word really has, or the quiz would teach the wrong number.
    for (const { word, digits } of words) expect(majorDigits(word), word).toBe(digits);
  });

  it("falls back to English when a language has no translation", () => {
    const tt = (key: string, fallback: string) => translateLoose("en", `x.${key}`, fallback);
    expect(practicePairs(tt)).toEqual(PAIR_POOL);
    expect(recallFacts(tt)[4]?.accept).toEqual(["Cervantes"]);
  });
});

describe("translations", () => {
  const en = MESSAGES.en;
  const placeholders = (s: string) => s.match(/\{\w+\}/g) ?? [];

  // A translation may leave a placeholder out (e.g. avoids a gendered noun) but never invent one.
  it.each(["es", "pt"] as const)(
    "%s has exactly the English keys and valid placeholders",
    (code) => {
      expect(Object.keys(MESSAGES[code]).sort()).toEqual(Object.keys(en).sort());
      for (const key of Object.keys(en) as (keyof typeof en)[]) {
        expect(MESSAGES[code][key].trim(), key).not.toBe("");
        const allowed = placeholders(en[key]);
        for (const ph of placeholders(MESSAGES[code][key])) expect(allowed, key).toContain(ph);
      }
    },
  );

  it("interpolates and falls back to English", () => {
    expect(translate("es", "profile.useDevice", { zone: "UTC" })).toContain("UTC");
    const original = MESSAGES.es["menu.signOut"];
    delete (MESSAGES.es as Record<string, string>)["menu.signOut"];
    expect(translate("es", "menu.signOut")).toBe("Sign out");
    MESSAGES.es["menu.signOut"] = original;
  });

  it("translates every auth error sentence and leaves unknown text alone", () => {
    for (const message of Object.values(AUTH_MESSAGES)) {
      expect(translateKnown("es", message)).not.toBe(message);
      expect(translateKnown("pt", message)).not.toBe(message);
    }
    expect(translateKnown("es", "Some unknown text")).toBe("Some unknown text");
    expect(translateKnown("es", undefined)).toBeUndefined();
  });
});
