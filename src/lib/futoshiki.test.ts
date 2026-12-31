import { describe, expect, it } from "vitest";
import { isSolved } from "./futoshiki";

const signs = {
  n: 3,
  ineqH: [
    ["<", ""],
    ["", ""],
    ["", ""],
  ],
  ineqV: [
    ["", "∨", ""],
    ["", "", ""],
  ],
};

describe("futoshiki isSolved", () => {
  it("accepts every board that follows the rules", () => {
    expect(
      isSolved({
        ...signs,
        grid: [
          [1, 2, 3],
          [3, 1, 2],
          [2, 3, 1],
        ],
      }),
    ).toBe(true);
    expect(
      isSolved({
        ...signs,
        grid: [
          [1, 3, 2],
          [3, 2, 1],
          [2, 1, 3],
        ],
      }),
    ).toBe(true);
  });

  it("rejects a broken sign, a repeated number and gaps", () => {
    expect(
      isSolved({
        ...signs,
        grid: [
          [2, 1, 3],
          [1, 3, 2],
          [3, 2, 1],
        ],
      }),
    ).toBe(false);
    expect(
      isSolved({
        ...signs,
        grid: [
          [1, 2, 3],
          [1, 2, 3],
          [2, 3, 1],
        ],
      }),
    ).toBe(false);
    expect(
      isSolved({
        ...signs,
        grid: [
          [1, 2, 3],
          [3, 1, 2],
          [2, 3, 0],
        ],
      }),
    ).toBe(false);
  });
});
