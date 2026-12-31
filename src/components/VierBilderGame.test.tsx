import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import VierBilderGame from "./VierBilderGame";

beforeEach(() => {
  window.localStorage.clear();
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

function pick(letter: string) {
  const button = screen
    .getAllByRole("button", { name: `Buchstabe ${letter}` })
    .find((b) => !(b as HTMLButtonElement).disabled);
  fireEvent.click(button!);
}

describe("VierBilderGame", () => {
  it("renders the emoji grid and letter buttons", () => {
    render(<VierBilderGame />);
    expect(screen.getByRole("group", { name: /Bildhinweise/ })).toBeInTheDocument();
    expect(screen.getByRole("group", { name: /Verfügbare Buchstaben/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Hinweis/ })).toBeInTheDocument();
  });

  it("passes axe-core checks on default render", async () => {
    const { container } = render(<VierBilderGame />);
    await act(async () => {
      await Promise.resolve();
    });
    const { expectNoA11yViolations } = await import("../test/a11y");
    await expectNoA11yViolations(container);
  });

  it("scores a solved puzzle once and moves on to the next one", () => {
    vi.useFakeTimers();
    render(<VierBilderGame />);
    for (const letter of "STRAND") pick(letter);
    expect(screen.getByText(/Punkte:/)).toHaveTextContent("Punkte: 50");
    act(() => {
      vi.advanceTimersByTime(1300);
    });
    expect(screen.getByText(/Rätsel:/)).toHaveTextContent("Rätsel: 2/");
    expect(screen.getByText(/Punkte:/)).toHaveTextContent("Punkte: 50");
  });

  it("uses a misplaced letter for the hint", () => {
    // Fill letters come out as "A": STRAND offers exactly one T.
    vi.spyOn(Math, "random").mockReturnValue(0);
    render(<VierBilderGame />);
    for (const letter of "SRT") pick(letter);
    fireEvent.click(screen.getByRole("button", { name: /Hinweis/ }));
    expect(screen.getByRole("button", { name: "Buchstabe 2: T" })).toBeInTheDocument();
  });

  it("starts over on the first puzzle", () => {
    render(<VierBilderGame />);
    pick("S");
    fireEvent.click(screen.getByRole("button", { name: "Von vorne" }));
    expect(screen.queryByRole("button", { name: "Buchstabe 1: S" })).not.toBeInTheDocument();
  });
});
