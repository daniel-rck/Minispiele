import { describe, expect, it } from "vitest";
import { type Board, canPlace, findMove, type Tile } from "./qwirkle";

const tile = (color: number, shape: number): Tile => ({ color, shape });

function board(...tiles: [number, number, Tile][]): Board {
  const out: Board = Array.from({ length: 5 }, () => Array<Tile | null>(5).fill(null));
  for (const [r, c, t] of tiles) out[r]![c] = t;
  return out;
}

describe("qwirkle", () => {
  it("asks for one color with different shapes or one shape with different colors", () => {
    const start = board([2, 1, tile(0, 0)], [2, 2, tile(0, 1)]);
    expect(canPlace(start, 2, 3, tile(0, 2))).toBe(true);
    expect(canPlace(start, 2, 3, tile(0, 1))).toBe(false); // duplicate
    expect(canPlace(start, 2, 3, tile(1, 1))).toBe(false); // mixes both rules
    expect(canPlace(start, 3, 2, tile(1, 1))).toBe(true); // new column, same shape
    expect(canPlace(start, 0, 0, tile(0, 2))).toBe(false); // touches nothing
    expect(canPlace(start, 2, 2, tile(0, 2))).toBe(false); // taken
  });

  it("checks the whole line a tile connects", () => {
    const gap = board([2, 0, tile(0, 0)], [2, 2, tile(0, 0)]);
    expect(canPlace(gap, 2, 1, tile(0, 1))).toBe(false);
  });

  it("finds a legal move or none", () => {
    expect(findMove(board(), [tile(1, 1)])).toEqual({ index: 0, r: 2, c: 2 });
    const start = board([2, 2, tile(0, 0)]);
    const move = findMove(start, [tile(1, 1), tile(0, 3)]);
    expect(move?.index).toBe(1);
    expect(findMove(start, [tile(1, 1), tile(0, 0)])).toBeNull();
  });
});
