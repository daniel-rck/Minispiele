import { act, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import PentominoGame from "./PentominoGame";

beforeEach(() => {
  window.localStorage.clear();
});

describe("PentominoGame", () => {
  it("renders the board and pieces panel", () => {
    render(<PentominoGame />);
    expect(screen.getByRole("group", { name: /Pentomino-Spielbrett/ })).toBeInTheDocument();
    expect(screen.getByRole("group", { name: /Pentomino-Teile/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Drehen/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Spiegeln/ })).toBeInTheDocument();
  });

  it("passes axe-core checks on default render", async () => {
    const { container } = render(<PentominoGame />);
    await act(async () => {
      await Promise.resolve();
    });
    const { expectNoA11yViolations } = await import("../test/a11y");
    await expectNoA11yViolations(container);
  });

  it("places a piece whose empty corner lies on another piece", () => {
    render(<PentominoGame />);
    const cell = (r: number, c: number) =>
      screen.getByRole("button", { name: `Brettfeld ${r},${c}` });
    fireEvent.click(screen.getByRole("button", { name: "Teil V" }));
    fireEvent.click(cell(1, 1)); // covers (1,1), (2,1), (3,1), (3,2), (3,3)
    fireEvent.click(screen.getByRole("button", { name: "Teil X" }));
    fireEvent.click(cell(3, 3)); // the X itself starts at (3,4) and (4,3)
    expect(screen.queryByRole("button", { name: "Teil X" })).not.toBeInTheDocument();
  });
});
