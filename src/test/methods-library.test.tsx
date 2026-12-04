import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { AppSplash } from "@/components/layout/AppSplash";
import { PracticeRounds } from "@/components/lessons/PracticeRounds";
import { practices } from "@/config/practices";
import { techniques } from "@/config/techniques";
import { isIntroSkipped, setIntroSkipped } from "@/lib/lessons/intro";

describe("intro preference", () => {
  beforeEach(() => localStorage.clear());

  it("shows the tutorial by default and remembers opting out per method", () => {
    expect(isIntroSkipped("mnemonics")).toBe(false);
    setIntroSkipped("mnemonics", true);
    expect(isIntroSkipped("mnemonics")).toBe(true);
    expect(isIntroSkipped("memory-palace")).toBe(false);
    setIntroSkipped("mnemonics", false);
    expect(isIntroSkipped("mnemonics")).toBe(false);
  });
});

describe("practices config", () => {
  it("only defines practices for real techniques, with usable rounds", () => {
    for (const [id, practice] of Object.entries(practices)) {
      expect(techniques.some((t) => t.id === id)).toBe(true);
      if (practice.kind === "phrase") {
        expect(practice.rounds.length).toBeGreaterThan(0);
        for (const round of practice.rounds) expect(round.letters.length).toBeGreaterThan(1);
      }
    }
  });
});

describe("AppSplash", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("shows the loading screen, then fades out and disappears", () => {
    render(<AppSplash />);
    expect(screen.getByRole("status", { name: "Loading Mentalist" })).toBeInTheDocument();
    act(() => void vi.advanceTimersByTime(2000));
    expect(screen.queryByRole("status", { name: "Loading Mentalist" })).not.toBeInTheDocument();
  });
});

describe("PracticeRounds", () => {
  const rounds = [
    { prompt: "One", letters: ["A", "B"], placeholder: "x" },
    { prompt: "Two", letters: ["C", "D"], placeholder: "y" },
  ];

  it("needs each round solved before moving on, then shows a summary", () => {
    const onClose = vi.fn();
    render(<PracticeRounds rounds={rounds} onClose={onClose} />);
    const next = screen.getByRole("button", { name: "Next round" });
    expect(next).toBeDisabled();

    fireEvent.change(screen.getByLabelText("Your phrase"), { target: { value: "Apple Banana" } });
    expect(screen.getByRole("button", { name: "Next round" })).toBeEnabled();
    fireEvent.click(screen.getByRole("button", { name: "Next round" }));

    fireEvent.change(screen.getByLabelText("Your phrase"), { target: { value: "Cat Dog" } });
    fireEvent.click(screen.getByRole("button", { name: "Finish" }));

    expect(screen.getByText(/You built 2 mnemonics/)).toBeInTheDocument();
    expect(screen.getByText("Apple Banana")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Done" }));
    expect(onClose).toHaveBeenCalled();
  });
});
