import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import FreecellGame from "./FreecellGame";

beforeEach(() => {
  window.localStorage.clear();
});

describe("FreecellGame", () => {
  it("moves the selected card to an empty free cell", () => {
    const { container } = render(<FreecellGame />);
    const [top, tableau] = Array.from(container.querySelectorAll(".grid-cols-8"));
    const column = tableau!.children[0]!;
    const card = column.lastElementChild!;
    const label = card.textContent;
    fireEvent.click(card);
    fireEvent.click(top!.children[0]!);
    expect(top!.children[0]).toHaveTextContent(label);
    expect(column.children).toHaveLength(6);
    expect(screen.getByText(/Züge:/)).toHaveTextContent("Züge: 1");
  });
});
