import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import LaddersGame from "./LaddersGame";

beforeEach(() => {
  window.localStorage.clear();
});

afterEach(() => {
  vi.useRealTimers();
});

describe("LaddersGame", () => {
  it("keeps the result closed once dismissed", () => {
    vi.useFakeTimers();
    render(<LaddersGame />);
    for (let i = 0; i < 2000 && !screen.queryByRole("dialog"); i++) {
      fireEvent.click(screen.getByRole("button", { name: "Würfeln" }));
      act(() => {
        vi.advanceTimersByTime(1000);
      });
    }
    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
