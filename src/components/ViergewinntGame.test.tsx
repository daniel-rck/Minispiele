import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import ViergewinntGame from "./ViergewinntGame";

beforeEach(() => {
  window.localStorage.clear();
});

afterEach(() => {
  vi.useRealTimers();
});

describe("ViergewinntGame", () => {
  it("renders the board and controls", () => {
    render(<ViergewinntGame />);
    expect(screen.getByRole("group", { name: /4-Gewinnt-Spielbrett/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Neues Spiel/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Gegen KI|2 Spieler/ })).toBeInTheDocument();
  });

  it("passes axe-core checks on default render", async () => {
    const { container } = render(<ViergewinntGame />);
    await act(async () => {
      await Promise.resolve();
    });
    const { expectNoA11yViolations } = await import("../test/a11y");
    await expectNoA11yViolations(container);
  });

  it("lets the computer answer every move", () => {
    vi.useFakeTimers();
    window.localStorage.setItem("minispiele.viergewinnt.difficulty.v1", JSON.stringify("easy"));
    const { container } = render(<ViergewinntGame />);
    const discs = (color: string) => container.querySelectorAll(`.${color}`).length;
    for (let round = 1; round <= 2; round++) {
      fireEvent.click(screen.getAllByRole("button", { name: "Spalte 1" })[0]!);
      act(() => {
        vi.advanceTimersByTime(500);
      });
      expect(discs("bg-rose-500")).toBe(round);
      expect(discs("bg-amber-300")).toBe(round);
    }
  });
});
