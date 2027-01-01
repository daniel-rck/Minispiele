export interface FutoshikiBoard {
  n: number;
  grid: number[][];
  ineqH: string[][]; // size n × (n-1) — between columns
  ineqV: string[][]; // size (n-1) × n — between rows
}

/**
 * Checks the rules instead of comparing with the generated board: givens and
 * signs usually allow more than one solution.
 */
export function isSolved({ n, grid, ineqH, ineqV }: FutoshikiBoard): boolean {
  const columns = grid.map((_, c) => grid.map((row) => row[c] ?? 0));
  const latin = [...grid, ...columns].every(
    (line) => new Set(line).size === n && line.every((v) => v >= 1 && v <= n),
  );
  if (!latin) return false;
  const holds = (sign: string | undefined, a: number, b: number) =>
    !sign || (sign === "<" || sign === "∧" ? a < b : a > b);
  return grid.every((row, r) =>
    row.every(
      (v, c) =>
        holds(ineqH[r]?.[c], v, row[c + 1] ?? 0) && holds(ineqV[r]?.[c], v, grid[r + 1]?.[c] ?? 0),
    ),
  );
}
