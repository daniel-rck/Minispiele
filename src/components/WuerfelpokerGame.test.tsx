import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import WuerfelpokerGame from "./WuerfelpokerGame";

beforeEach(() => {
  window.localStorage.clear();
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("WuerfelpokerGame", () => {
  it("renders the dice and controls", () => {
    render(<WuerfelpokerGame />);
    expect(screen.getByRole("button", { name: /Würfeln/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Würfel 1/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Neue Runde/ })).toBeInTheDocument();
  });

  it("passes axe-core checks on default render", async () => {
    const { container } = render(<WuerfelpokerGame />);
    await act(async () => {
      await Promise.resolve();
    });
    const { expectNoA11yViolations } = await import("../test/a11y");
    await expectNoA11yViolations(container);
  });

  it("compares pairs by the pair, not by the highest kicker", () => {
    vi.useFakeTimers();
    // Player keeps 5 5 4 3 2, the computer ends with 1 1 6 4 3 (first roll, then
    // two re-rolls of its three single dice).
    const player = [5, 5, 4, 3, 2];
    const computer = [1, 1, 6, 4, 3, 6, 4, 3, 6, 4, 3];
    const rolls = [...player, ...player, ...player, ...computer];
    vi.spyOn(Math, "random").mockImplementation(() => ((rolls.shift() ?? 1) - 0.5) / 6);
    render(<WuerfelpokerGame />);
    for (let i = 0; i < 3; i++) fireEvent.click(screen.getByRole("button", { name: /Würfeln/ }));
    act(() => {
      vi.advanceTimersByTime(500);
    });
    expect(screen.getByText(/^Du:/)).toHaveTextContent("Du: 1");
  });
});
