import { describe, expect, it } from "vitest";
import { generateNurikabe, nurikabeError, type NurikabePuzzle } from "./nurikabe";
import { makeSeededRng } from "./twentyFortyEight";

/** Tries every island of the right size for each clue. */
function solvable({ n, clues }: NurikabePuzzle): boolean {
  const list = [...clues].map(([key, size]) => {
    const [r = 0, c = 0] = key.split(",").map(Number);
    return { idx: r * n + c, size };
  });
  const around = (i: number) =>
    [i % n ? i - 1 : -1, i % n < n - 1 ? i + 1 : -1, i - n, i + n].filter(
      (j) => j >= 0 && j < n * n,
    );
  const shapes = (idx: number, size: number): number[][] => {
    let level = new Map([[String(idx), [idx]]]);
    for (let s = 1; s < size; s++) {
      const next = new Map<string, number[]>();
      for (const shape of level.values()) {
        for (const j of shape.flatMap(around)) {
          if (shape.includes(j)) continue;
          const grown = [...shape, j].sort((a, b) => a - b);
          next.set(grown.join(), grown);
        }
      }
      level = next;
    }
    return [...level.values()];
  };
  const options = list
    .map(({ idx, size }) => shapes(idx, size))
    .sort((a, b) => a.length - b.length);
  const place = (k: number, white: Set<number>): boolean => {
    if (k === options.length) {
      const sea = Array.from({ length: n * n }, (_, i) => !white.has(i));
      return nurikabeError({ n, clues }, sea) === null;
    }
    return options[k]!.some(
      (shape) =>
        !shape.some((i) => white.has(i) || around(i).some((j) => white.has(j))) &&
        place(k + 1, new Set([...white, ...shape])),
    );
  };
  return place(0, new Set());
}

describe("nurikabe", () => {
  it("generates puzzles that have a solution", () => {
    for (let seed = 0; seed < 40; seed++) {
      expect(solvable(generateNurikabe(5, makeSeededRng(seed)))).toBe(true);
    }
  });

  it.each([7, 9])("generates a %i×%i board", (n) => {
    for (let seed = 0; seed < 20; seed++) {
      expect(generateNurikabe(n, makeSeededRng(seed)).clues.size).toBeGreaterThan(2);
    }
  });

  it("rejects an island without a clue and one with two clues", () => {
    const row = (...cells: number[]) => cells.map((v) => v === 1);
    const open = { n: 3, clues: new Map([["0,0", 1]]) };
    expect(nurikabeError(open, [...row(0, 1, 0), ...row(1, 1, 0), ...row(0, 0, 0)])).toMatch(
      /braucht eine Zahl/,
    );
    const shared = {
      n: 2,
      clues: new Map([
        ["0,0", 2],
        ["0,1", 2],
      ]),
    };
    expect(nurikabeError(shared, [...row(0, 0), ...row(1, 1)])).toMatch(/Zwei Zahlen/);
  });
});
