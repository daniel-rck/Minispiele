/** 0 empty, 1 line, 2 marked as "no line" */
export type EdgeState = 0 | 1 | 2;

export interface SlitherlinkPuzzle {
  n: number;
  clues: number[][]; // -1 = no clue
  hEdges: EdgeState[][]; // (n+1) rows × n cols
  vEdges: EdgeState[][]; // n rows × (n+1) cols
}

export function countSides(puzzle: SlitherlinkPuzzle, r: number, c: number): number {
  let count = 0;
  if (puzzle.hEdges[r]?.[c] === 1) count++;
  if (puzzle.hEdges[r + 1]?.[c] === 1) count++;
  if (puzzle.vEdges[r]?.[c] === 1) count++;
  if (puzzle.vEdges[r]?.[c + 1] === 1) count++;
  return count;
}

/** All clues are met and the lines form exactly one closed loop. */
export function isSolved(puzzle: SlitherlinkPuzzle): boolean {
  const { n, clues, hEdges, vEdges } = puzzle;
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      const clue = clues[r]?.[c] ?? -1;
      if (clue >= 0 && countSides(puzzle, r, c) !== clue) return false;
    }
  }
  const links = new Map<number, number[]>();
  const connect = (a: number, b: number) => {
    links.set(a, [...(links.get(a) ?? []), b]);
    links.set(b, [...(links.get(b) ?? []), a]);
  };
  const dot = (r: number, c: number) => r * (n + 1) + c;
  hEdges.forEach((row, r) => row.forEach((v, c) => v === 1 && connect(dot(r, c), dot(r, c + 1))));
  vEdges.forEach((row, r) => row.forEach((v, c) => v === 1 && connect(dot(r, c), dot(r + 1, c))));
  if ([...links.values()].some((dots) => dots.length !== 2)) return false;
  const loop = new Set([...links.keys()].slice(0, 1));
  for (const at of loop) for (const next of links.get(at) ?? []) loop.add(next);
  return loop.size > 0 && loop.size === links.size;
}
