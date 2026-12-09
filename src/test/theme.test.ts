import { beforeEach, describe, expect, it } from "vitest";

import {
  DEFAULT_THEME,
  THEME_INIT_SCRIPT,
  THEME_STORAGE_KEY,
  parsePreference,
  resolveTheme,
  setThemePreference,
} from "@/lib/theme/theme";

describe("theme preference", () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.className = "";
  });

  it("defaults to dark and ignores invalid stored values", () => {
    expect(DEFAULT_THEME).toBe("dark");
    expect(parsePreference(null)).toBe("dark");
    expect(parsePreference("neon")).toBe("dark");
    expect(parsePreference("light")).toBe("light");
    expect(parsePreference("system")).toBe("system");
  });

  it("resolves system from the device setting", () => {
    expect(resolveTheme("system", true)).toBe("dark");
    expect(resolveTheme("system", false)).toBe("light");
    expect(resolveTheme("light", true)).toBe("light");
    expect(resolveTheme("dark", false)).toBe("dark");
  });

  it("applies the class, color-scheme and stores the choice", () => {
    setThemePreference("dark");
    expect(document.documentElement.classList.contains("dark")).toBe(true);
    expect(document.documentElement.style.colorScheme).toBe("dark");
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe("dark");

    setThemePreference("light");
    expect(document.documentElement.classList.contains("dark")).toBe(false);
    expect(document.documentElement.style.colorScheme).toBe("light");
  });

  it("the pre-paint script picks dark by default and light when saved", () => {
    new Function(THEME_INIT_SCRIPT)();
    expect(document.documentElement.classList.contains("dark")).toBe(true);

    localStorage.setItem(THEME_STORAGE_KEY, "light");
    new Function(THEME_INIT_SCRIPT)();
    expect(document.documentElement.classList.contains("dark")).toBe(false);
  });
});

import {
  ACCENTS,
  ACCENT_INIT_SCRIPT,
  ACCENT_STORAGE_KEY,
  DEFAULT_ACCENT,
  parseAccent,
  setAccent,
} from "@/lib/theme/accent";

describe("accent colour", () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.removeAttribute("data-accent");
  });

  it("defaults to crimson and ignores invalid values", () => {
    expect(DEFAULT_ACCENT).toBe("crimson");
    expect(parseAccent("nope")).toBe("crimson");
    expect(parseAccent(null)).toBe("crimson");
    for (const accent of ACCENTS) expect(parseAccent(accent)).toBe(accent);
  });

  it("sets and clears the data-accent attribute and remembers the choice", () => {
    setAccent("violet");
    expect(document.documentElement.getAttribute("data-accent")).toBe("violet");
    expect(localStorage.getItem(ACCENT_STORAGE_KEY)).toBe("violet");
    setAccent("crimson");
    expect(document.documentElement.hasAttribute("data-accent")).toBe(false);
  });

  it("the head script restores a stored accent and ignores junk", () => {
    localStorage.setItem(ACCENT_STORAGE_KEY, "emerald");
    new Function(ACCENT_INIT_SCRIPT)();
    expect(document.documentElement.getAttribute("data-accent")).toBe("emerald");
    document.documentElement.removeAttribute("data-accent");
    localStorage.setItem(ACCENT_STORAGE_KEY, "<script>");
    new Function(ACCENT_INIT_SCRIPT)();
    expect(document.documentElement.hasAttribute("data-accent")).toBe(false);
  });
});
