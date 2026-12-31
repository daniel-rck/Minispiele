import { describe, expect, it } from "vitest";
import { type EdgeState, isSolved, type SlitherlinkPuzzle } from "./slitherlink";

function board(clues: number[][], cells: [number, number][]): SlitherlinkPuzzle {
  const n = clues.length;
  const hEdges = Array.from({ length: n + 1 }, () => Array<EdgeState>(n).fill(0));
  const vEdges = Array.from({ length: n }, () => Array<EdgeState>(n + 1).fill(0));
  for (const [r, c] of cells) {
    hEdges[r]![c] = hEdges[r + 1]![c] = vEdges[r]![c] = vEdges[r]![c + 1] = 1;
  }
  return { n, clues, hEdges, vEdges };
}
const open = () => Array.from({ length: 4 }, () => Array<number>(4).fill(-1));

describe("slitherlink isSolved", () => {
  it("accepts a single closed loop that meets the clues", () => {
    const clues = open();
    clues[1]![1] = 4;
    expect(isSolved(board(clues, [[1, 1]]))).toBe(true);
  });

  it("rejects loose lines although every clue is met", () => {
    const puzzle = board(open(), []);
    puzzle.hEdges[0] = [1, 1, 1, 1];
    expect(isSolved(puzzle)).toBe(false);
  });

  it("rejects two separate loops and crossing lines", () => {
    expect(
      isSolved(
        board(open(), [
          [0, 0],
          [2, 2],
        ]),
      ),
    ).toBe(false);
    expect(
      isSolved(
        board(open(), [
          [0, 0],
          [1, 1],
        ]),
      ),
    ).toBe(false);
  });
});
