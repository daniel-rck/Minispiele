import { describe, expect, it } from "vitest";
import { generateHitori } from "./hitori";
import { makeSeededRng } from "./twentyFortyEight";

describe("generateHitori", () => {
  it.each([5, 6, 7])("only builds %i×%i boards with a solution", (n) => {
    for (let seed = 0; seed < 200; seed++) {
      const { numbers, black } = generateHitori(n, makeSeededRng(seed));
      for (let i = 0; i < n; i++) {
        const row = numbers[i]!.filter((_, c) => !black[i]![c]);
        const col = numbers.map((r) => r[i]!).filter((_, r) => !black[r]![i]);
        expect(new Set(row).size).toBe(row.length);
        expect(new Set(col).size).toBe(col.length);
      }
      const cells = black.flatMap((row, r) => row.map((b, c) => ({ b, r, c })));
      for (const { b, r, c } of cells) {
        if (b) expect(black[r + 1]?.[c] || black[r]![c + 1]).toBeFalsy();
        else
          expect([
            black[r - 1]?.[c],
            black[r + 1]?.[c],
            black[r]![c - 1],
            black[r]![c + 1],
          ]).toContain(false);
      }
      expect(cells.filter(({ b }) => b).length).toBeGreaterThanOrEqual(Math.floor(n * n * 0.2) - 1);
    }
  });
});
