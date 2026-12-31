export interface Tile {
  color: number;
  shape: number;
}

export type Board = (Tile | null)[][];

const AXES = [
  [0, 1],
  [1, 0],
] as const;

/** The unbroken line of tiles next to a cell, looking both ways along one axis. */
function lineThrough(board: Board, r: number, c: number, dr: number, dc: number): Tile[] {
  const out: Tile[] = [];
  for (const dir of [1, -1]) {
    for (let i = 1; ; i++) {
      const tile = board[r + dr * i * dir]?.[c + dc * i * dir];
      if (!tile) break;
      out.push(tile);
    }
  }
  return out;
}

/**
 * Whether a tile may go on this cell: it touches another tile (except on an
 * empty board), and every line it joins shows one color with different shapes
 * or one shape with different colors.
 */
export function canPlace(board: Board, r: number, c: number, tile: Tile): boolean {
  if (board[r]?.[c] !== null) return false;
  const lines = AXES.map(([dr, dc]) => lineThrough(board, r, c, dr, dc));
  if (lines.every((line) => line.length === 0)) return board.flat().every((cell) => !cell);
  return lines.every((line) => {
    const all = [...line, tile];
    const colors = new Set(all.map((t) => t.color)).size;
    const shapes = new Set(all.map((t) => t.shape)).size;
    return (
      line.length === 0 ||
      (colors === 1 && shapes === all.length) ||
      (shapes === 1 && colors === all.length)
    );
  });
}

export interface Move {
  index: number;
  r: number;
  c: number;
}

/** The first legal move for a hand, starting in the middle of an empty board. */
export function findMove(board: Board, hand: readonly Tile[]): Move | null {
  const center = Math.floor(board.length / 2);
  if (board.flat().every((cell) => !cell)) {
    return hand.length > 0 ? { index: 0, r: center, c: center } : null;
  }
  for (const [index, tile] of hand.entries()) {
    for (const [r, row] of board.entries()) {
      for (const c of row.keys()) if (canPlace(board, r, c, tile)) return { index, r, c };
    }
  }
  return null;
}
