import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import AriaLive from "./AriaLive";
import BinairoGame from "./BinairoGame";
import HitoriGame from "./HitoriGame";

describe("AriaLive", () => {
  it("is hidden from view by default", () => {
    render(<AriaLive message="Hallo" />);
    expect(screen.getByRole("status")).toHaveClass("sr-only");
  });

  it("is visible where the result appears nowhere else", () => {
    render(<BinairoGame />);
    render(<HitoriGame />);
    for (const status of screen.getAllByRole("status")) expect(status).not.toHaveClass("sr-only");
  });
});
