export type BinairoCell = -1 | 0 | 1; // -1 = empty

/**
 * Checks the rules instead of comparing with the generated board: the givens
 * usually allow more than one solution.
 */
export function isSolved(grid: readonly (readonly BinairoCell[])[]): boolean {
  const n = grid.length;
  const columns = grid.map((_, c) => grid.map((row) => row[c] ?? -1));
  return [...grid, ...columns].every(
    (line) =>
      line.filter((v) => v === 0).length === n / 2 &&
      line.filter((v) => v === 1).length === n / 2 &&
      line.every((v, i) => v !== line[i + 1] || v !== line[i + 2]),
  );
}
