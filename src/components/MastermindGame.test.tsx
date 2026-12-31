import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import MastermindGame from "./MastermindGame";

beforeEach(() => {
  window.localStorage.clear();
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("MastermindGame", () => {
  it("opens the result with the restart button after a new best", () => {
    vi.useFakeTimers();
    vi.spyOn(Math, "random").mockReturnValue(0);
    render(<MastermindGame />);
    const color = screen.getByRole("group", { name: "Farbpalette" }).querySelector("button")!;
    for (let i = 0; i < 4; i++) fireEvent.click(color);
    fireEvent.click(screen.getByRole("button", { name: "Prüfen" }));
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(screen.getByRole("dialog", { name: "Geknackt!" })).toBeInTheDocument();
  });
});
