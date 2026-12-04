import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { AssociationScene } from "@/components/lessons/AssociationScene";
import { LessonPlayer } from "@/components/lessons/LessonPlayer";
import { PhrasePractice } from "@/components/lessons/PhrasePractice";
import { RecallScene } from "@/components/lessons/RecallScene";
import { lessons, type Lesson } from "@/config/lessons";
import { techniques } from "@/config/techniques";

describe("lesson content", () => {
  it("only defines lessons for real techniques, with complete steps", () => {
    for (const [id, lesson] of Object.entries(lessons)) {
      expect(techniques.some((t) => t.id === id)).toBe(true);
      expect(lesson.techniqueId).toBe(id);
      expect(lesson.steps.length).toBeGreaterThan(1);
      for (const step of lesson.steps) {
        expect(step.title.trim()).not.toBe("");
        expect(step.caption.trim()).not.toBe("");
        expect(step.durationMs).toBeGreaterThan(0);
      }
    }
  });
});

describe("LessonPlayer", () => {
  const lesson: Lesson = {
    techniqueId: "x",
    title: "X",
    steps: [
      { title: "First", caption: "one", durationMs: 1000 },
      { title: "Second", caption: "two", durationMs: 1000 },
      { title: "Third", caption: "three", durationMs: 1000 },
    ],
  };
  const Scene = ({ stage }: { stage: number }) => <div data-testid="scene">{stage}</div>;

  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("plays on its own, then stops on the last step", () => {
    render(<LessonPlayer lesson={lesson} Scene={Scene} />);
    expect(screen.getByText("First")).toBeInTheDocument();
    act(() => void vi.advanceTimersByTime(1000));
    expect(screen.getByText("Second")).toBeInTheDocument();
    act(() => void vi.advanceTimersByTime(5000));
    expect(screen.getByText("Third")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Replay lesson" })).toBeInTheDocument();
  });

  it("pauses, steps with the buttons, and goes back", () => {
    render(<LessonPlayer lesson={lesson} Scene={Scene} />);
    fireEvent.click(screen.getByRole("button", { name: "Pause lesson" }));
    act(() => void vi.advanceTimersByTime(5000));
    expect(screen.getByText("First")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Next step" }));
    expect(screen.getByText("Second")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Previous step" }));
    expect(screen.getByText("First")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Previous step" })).toBeDisabled();
  });

  it("replays from the start", () => {
    render(<LessonPlayer lesson={lesson} Scene={Scene} />);
    act(() => void vi.advanceTimersByTime(5000));
    fireEvent.click(screen.getByRole("button", { name: "Replay lesson" }));
    expect(screen.getByText("First")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Pause lesson" })).toBeInTheDocument();
  });
});

describe("AssociationScene", () => {
  it("shows the fact and, at the chain step, the full path back to the answer", () => {
    const { rerender } = render(<AssociationScene stage={0} playing={false} />);
    expect(screen.getByText("Capital of Australia")).toBeInTheDocument();
    expect(screen.getByText(/Hard to picture/)).toBeInTheDocument();

    rerender(<AssociationScene stage={4} playing={false} />);
    expect(screen.getByText("Australia")).toBeInTheDocument();
    expect(screen.getByText("Canberra")).toBeInTheDocument();
  });
});

describe("RecallScene", () => {
  it("shows the question, the answer step and the growing review gaps", () => {
    const { rerender } = render(<RecallScene stage={1} playing={false} />);
    expect(screen.getByText("Capital of Australia?")).toBeInTheDocument();

    rerender(<RecallScene stage={2} playing={false} />);
    expect(screen.getByText("Good")).toBeInTheDocument();

    rerender(<RecallScene stage={3} playing={false} />);
    expect(screen.getByText("10 min")).toBeInTheDocument();
    expect(screen.getByText("3 days")).toBeInTheDocument();
  });
});

describe("lesson practice", () => {
  it("only uses practices with letters and a prompt", () => {
    for (const lesson of Object.values(lessons)) {
      if (!lesson.practice) continue;
      const list = "items" in lesson.practice ? lesson.practice.items : lesson.practice.letters;
      expect(list.length).toBeGreaterThan(1);
      expect(lesson.practice.prompt.trim()).not.toBe("");
    }
  });
});

describe("PhrasePractice", () => {
  const practice = { prompt: "Make a phrase", letters: ["G", "B", "D"], placeholder: "x" };

  it("celebrates only when every word matches its letter", () => {
    render(<PhrasePractice practice={practice} />);
    const input = screen.getByLabelText("Your phrase");

    fireEvent.change(input, { target: { value: "Good Cats" } });
    expect(screen.queryByText(/It works/)).not.toBeInTheDocument();
    expect(screen.getByText(/Check the red letters/)).toBeInTheDocument();

    fireEvent.change(input, { target: { value: "Good Bears Dance" } });
    expect(screen.getByText(/It works/)).toBeInTheDocument();
  });
});
