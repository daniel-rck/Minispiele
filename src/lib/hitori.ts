export interface HitoriPuzzle {
  numbers: number[][];
  /** One valid set of black cells; the generator starts from it. */
  black: boolean[][];
}

const NEIGHBOURS = [
  [-1, 0],
  [1, 0],
  [0, -1],
  [0, 1],
] as const;

function shuffled<T>(items: readonly T[], rng: () => number): T[] {
  const out = items.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

function latinSquare(n: number, rng: () => number): number[][] {
  const order = Array.from({ length: n }, (_, i) => i);
  const rows = shuffled(order, rng);
  const cols = shuffled(order, rng);
  return rows.map((r) => cols.map((c) => ((r + c) % n) + 1));
}

function whiteConnected(black: boolean[][]): boolean {
  const n = black.length;
  const white = black.flatMap((row, r) => row.flatMap((b, c) => (b ? [] : [r * n + c])));
  const seen = new Set(white.slice(0, 1));
  for (const idx of seen) {
    for (const [dr, dc] of NEIGHBOURS) {
      const r = Math.floor(idx / n) + dr;
      const c = (idx % n) + dc;
      if (black[r]?.[c] === false) seen.add(r * n + c);
    }
  }
  return seen.size === white.length;
}

/**
 * Builds the puzzle backwards from a solution: black cells are placed by the
 * rules on a latin square, then each takes a number its row or column already
 * shows. Any other order produces boards without a solution.
 */
export function generateHitori(n: number, rng: () => number = Math.random): HitoriPuzzle {
  const numbers = latinSquare(n, rng);
  const black = Array.from({ length: n }, () => Array<boolean>(n).fill(false));
  const target = Math.floor(n * n * 0.25);
  let placed = 0;
  for (const idx of shuffled(
    Array.from({ length: n * n }, (_, i) => i),
    rng,
  )) {
    if (placed === target) break;
    const r = Math.floor(idx / n);
    const c = idx % n;
    if (NEIGHBOURS.some(([dr, dc]) => black[r + dr]?.[c + dc])) continue;
    black[r]![c] = true;
    if (whiteConnected(black)) placed++;
    else black[r]![c] = false;
  }
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (!black[r]![c]) continue;
      const visible = Array.from({ length: n }, (_, i) => i).flatMap((i) => [
        ...(black[r]![i] ? [] : [numbers[r]![i]!]),
        ...(black[i]![c] ? [] : [numbers[i]![c]!]),
      ]);
      numbers[r]![c] = visible[Math.floor(rng() * visible.length)]!;
    }
  }
  return { numbers, black };
}
