export type HintCell = { d?: number; r?: number };
export type Cell = "B" | "W" | HintCell;

export interface KakuroPuzzle {
  size: number;
  grid: Cell[][];
  solution: number[][];
}

export const KAKURO_PUZZLES: readonly KakuroPuzzle[] = [
  {
    size: 6,
    grid: [
      ["B", "B", "B", { d: 9 }, { d: 24 }, "B"],
      ["B", { d: 10 }, { d: 17, r: 9 }, "W", "W", "B"],
      [{ r: 19 }, "W", "W", "W", "W", { d: 17 }],
      [{ r: 15 }, "W", "W", { d: 5, r: 10 }, "W", "W"],
      ["B", { r: 18 }, "W", "W", "W", "W"],
      ["B", { r: 11 }, "W", "W", "B", "B"],
    ],
    solution: [
      [0, 0, 0, 0, 0, 0],
      [0, 0, 0, 2, 7, 0],
      [0, 1, 2, 7, 9, 0],
      [0, 9, 6, 0, 2, 8],
      [0, 0, 1, 2, 6, 9],
      [0, 0, 8, 3, 0, 0],
    ],
  },
  {
    size: 7,
    grid: [
      ["B", { d: 8 }, { d: 15 }, { d: 15 }, "B", "B", "B"],
      [{ r: 23 }, "W", "W", "W", "B", { d: 9 }, { d: 7 }],
      [{ r: 9 }, "W", "W", "W", { d: 21, r: 4 }, "W", "W"],
      ["B", { d: 11 }, { d: 8, r: 23 }, "W", "W", "W", "W"],
      [{ r: 21 }, "W", "W", "W", "W", { d: 5 }, { d: 17 }],
      [{ r: 3 }, "W", "W", { r: 21 }, "W", "W", "W"],
      ["B", "B", "B", { r: 12 }, "W", "W", "W"],
    ],
    solution: [
      [0, 0, 0, 0, 0, 0, 0],
      [0, 6, 9, 8, 0, 0, 0],
      [0, 2, 6, 1, 0, 1, 3],
      [0, 0, 0, 2, 9, 8, 4],
      [0, 9, 7, 4, 1, 0, 0],
      [0, 2, 1, 0, 8, 4, 9],
      [0, 0, 0, 0, 3, 1, 8],
    ],
  },
  {
    size: 7,
    grid: [
      ["B", { d: 9 }, { d: 17 }, { d: 21 }, "B", { d: 23 }, { d: 3 }],
      [{ r: 11 }, "W", "W", "W", { r: 9 }, "W", "W"],
      [{ r: 22 }, "W", "W", "W", { d: 25, r: 8 }, "W", "W"],
      ["B", "B", { d: 22, r: 24 }, "W", "W", "W", "B"],
      ["B", { d: 10, r: 23 }, "W", "W", "W", { d: 17 }, { d: 8 }],
      [{ r: 10 }, "W", "W", { r: 11 }, "W", "W", "W"],
      [{ r: 14 }, "W", "W", { r: 23 }, "W", "W", "W"],
    ],
    solution: [
      [0, 0, 0, 0, 0, 0, 0],
      [0, 1, 8, 2, 0, 8, 1],
      [0, 8, 9, 5, 0, 6, 2],
      [0, 0, 0, 8, 7, 9, 0],
      [0, 0, 8, 6, 9, 0, 0],
      [0, 1, 9, 0, 1, 8, 2],
      [0, 9, 5, 0, 8, 9, 6],
    ],
  },
];

export function isWhiteCell(cell: Cell): boolean {
  return cell === "W";
}

export function isHintCell(cell: Cell): cell is HintCell {
  return typeof cell === "object";
}
