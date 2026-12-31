export type Cell = 0 | 1 | 2; // 0 empty, 1 filled, 2 marked X

export interface Nonogram {
  size: number;
  solution: number[]; // 0 or 1
  rowHints: number[][];
  colHints: number[][];
}

export function computeHints(line: number[]): number[] {
  const out: number[] = [];
  let run = 0;
  for (const v of line) {
    if (v === 1) run++;
    else if (run > 0) {
      out.push(run);
      run = 0;
    }
  }
  if (run > 0) out.push(run);
  if (out.length === 0) out.push(0);
  return out;
}

function hintsOf(size: number, filled: number[]): Pick<Nonogram, "rowHints" | "colHints"> {
  const steps = Array.from({ length: size }, (_, i) => i);
  return {
    rowHints: steps.map((r) => computeHints(steps.map((c) => filled[r * size + c]!))),
    colHints: steps.map((c) => computeHints(steps.map((r) => filled[r * size + c]!))),
  };
}

export function generate(size: number, rng: () => number = Math.random): Nonogram {
  const solution = Array.from({ length: size * size }, () => 0) as number[];
  // generate semi-dense pattern (50-60% fill)
  for (let i = 0; i < solution.length; i++) {
    solution[i] = rng() < 0.55 ? 1 : 0;
  }
  // ensure not empty: at least one filled per row/col
  for (let r = 0; r < size; r++) {
    if (!Array.from({ length: size }, (_, c) => solution[r * size + c]).some((v) => v === 1)) {
      const c = Math.floor(rng() * size);
      solution[r * size + c] = 1;
    }
  }
  for (let c = 0; c < size; c++) {
    if (!Array.from({ length: size }, (_, r) => solution[r * size + c]).some((v) => v === 1)) {
      const r = Math.floor(rng() * size);
      solution[r * size + c] = 1;
    }
  }
  const { rowHints, colHints } = hintsOf(size, solution);
  return { size, solution, rowHints, colHints };
}

/** Hints often fit more than one picture; every one that matches them counts. */
export function isSolved(puzzle: Nonogram, cells: Cell[]): boolean {
  const { rowHints, colHints } = hintsOf(
    puzzle.size,
    cells.map((v) => (v === 1 ? 1 : 0)),
  );
  const same = (a: number[][], b: number[][]) => a.every((h, i) => h.join() === b[i]?.join());
  return same(puzzle.rowHints, rowHints) && same(puzzle.colHints, colHints);
}
