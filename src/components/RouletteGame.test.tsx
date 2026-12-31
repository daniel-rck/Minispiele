import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import RouletteGame from "./RouletteGame";

beforeEach(() => {
  window.localStorage.clear();
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("RouletteGame", () => {
  it("renders the wheel, chip selector, and bet grid", () => {
    render(<RouletteGame />);
    expect(screen.getByText(/Guthaben:/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Drehen/ })).toBeInTheDocument();
    expect(screen.getByRole("group", { name: /Einsatzfelder Zahlen/ })).toBeInTheDocument();
    expect(screen.getByRole("group", { name: /Außenwetten/ })).toBeInTheDocument();
  });

  it("passes axe-core checks on default render", async () => {
    const { container } = render(<RouletteGame />);
    await act(async () => {
      await Promise.resolve();
    });
    const { expectNoA11yViolations } = await import("../test/a11y");
    await expectNoA11yViolations(container);
  });

  it("keeps the stake when the page is left mid-spin", () => {
    vi.useFakeTimers();
    const { unmount } = render(<RouletteGame />);
    fireEvent.click(screen.getByRole("button", { name: /^Rot/ }));
    fireEvent.click(screen.getByRole("button", { name: /Drehen/ }));
    unmount();
    vi.advanceTimersByTime(3000);
    render(<RouletteGame />);
    expect(screen.getByText(/Guthaben:/)).toHaveTextContent("1000");
  });
});
