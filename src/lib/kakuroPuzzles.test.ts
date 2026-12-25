import { describe, expect, it } from "vitest";
import { isHintCell, isWhiteCell, KAKURO_PUZZLES, type KakuroPuzzle } from "./kakuroPuzzles";

type Run = { cells: [number, number][]; sum: number };

/** Every run with the hint in front of it; a run without a hint fails the test. */
function runsOf(puzzle: KakuroPuzzle): Run[] {
  const white = (r: number, c: number) => isWhiteCell(puzzle.grid[r]?.[c] ?? "B");
  const runs: Run[] = [];
  for (const [dr, dc, key] of [
    [0, 1, "r"],
    [1, 0, "d"],
  ] as const) {
    for (let r = 0; r < puzzle.size; r++) {
      for (let c = 0; c < puzzle.size; c++) {
        const hint = puzzle.grid[r]?.[c] ?? "B";
        const starts = white(r + dr, c + dc) && !white(r, c);
        const sum = isHintCell(hint) ? hint[key] : undefined;
        expect(sum !== undefined, `hint ${key} at ${r},${c}`).toBe(starts);
        if (sum === undefined) continue;
        const cells: [number, number][] = [];
        for (let i = 1; white(r + dr * i, c + dc * i); i++) cells.push([r + dr * i, c + dc * i]);
        runs.push({ cells, sum });
      }
    }
  }
  return runs;
}

/** Number of solutions, counted up to 2. */
function countSolutions(runs: Run[]): number {
  const state = runs.map((run) => ({ left: run.sum, open: run.cells.length, used: 0 }));
  const cells = new Map<string, number[]>();
  runs.forEach((run, i) => {
    for (const cell of run.cells) cells.set(cell.join(), [...(cells.get(cell.join()) ?? []), i]);
  });
  const fits = (i: number, digit: number): boolean => {
    const run = state[i]!;
    if (run.used & (1 << digit)) return false;
    const free = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((d) => d !== digit && !(run.used & (1 << d)));
    const open = run.open - 1;
    const low = free.slice(0, open).reduce((a, b) => a + b, digit);
    const high = free.slice(free.length - open).reduce((a, b) => a + b, digit);
    return run.left >= low && run.left <= high;
  };
  const solve = (): number => {
    let best: { key: string; digits: number[] } | undefined;
    for (const [key, of] of cells) {
      const digits = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((d) => of.every((i) => fits(i, d)));
      if (!best || digits.length < best.digits.length) best = { key, digits };
      if (digits.length === 0) return 0;
    }
    if (!best) return 1;
    const of = cells.get(best.key)!;
    cells.delete(best.key);
    let found = 0;
    for (const digit of best.digits) {
      for (const i of of) {
        const run = state[i]!;
        run.left -= digit;
        run.open--;
        run.used |= 1 << digit;
      }
      found += solve();
      for (const i of of) {
        const run = state[i]!;
        run.left += digit;
        run.open++;
        run.used &= ~(1 << digit);
      }
      if (found > 1) break;
    }
    cells.set(best.key, of);
    return found;
  };
  return solve();
}

describe("Kakuro puzzles", () => {
  it.each(KAKURO_PUZZLES.map((p, i) => [i, p] as const))(
    "puzzle %i: hints match the solution, no digit twice in a run, exactly one solution",
    (_, puzzle) => {
      const runs = runsOf(puzzle);
      for (const { cells, sum } of runs) {
        const digits = cells.map(([r, c]) => puzzle.solution[r]?.[c] ?? 0);
        expect(cells.length).toBeGreaterThan(1);
        expect(new Set(digits).size).toBe(digits.length);
        expect(digits.reduce((a, b) => a + b, 0)).toBe(sum);
      }
      expect(countSolutions(runs)).toBe(1);
    },
  );
});
