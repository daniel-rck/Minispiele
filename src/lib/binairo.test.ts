import { describe, expect, it } from "vitest";
import { type BinairoCell, isSolved } from "./binairo";

const grid = (rows: string): BinairoCell[][] =>
  rows.split(" ").map((row) => Array.from(row, (ch) => (ch === "." ? -1 : (Number(ch) as 0 | 1))));

describe("binairo isSolved", () => {
  it("accepts every board that follows the rules", () => {
    expect(isSolved(grid("0011 1100 0011 1100"))).toBe(true);
    expect(isSolved(grid("0101 1010 0101 1010"))).toBe(true);
  });

  it("rejects gaps, uneven lines and three equal digits in a row", () => {
    expect(isSolved(grid("0101 1010 0101 101."))).toBe(false);
    expect(isSolved(grid("0101 1010 0101 1011"))).toBe(false);
    expect(isSolved(grid("000111 111000 000111 111000 000111 111000"))).toBe(false);
  });
});
