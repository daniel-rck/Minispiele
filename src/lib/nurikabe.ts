export interface NurikabePuzzle {
  n: number;
  /** Island size per clue cell, keyed `row,col`. */
  clues: Map<string, number>;
}

const MAX_ISLAND = 6;

function neighbours(idx: number, n: number): number[] {
  const r = Math.floor(idx / n);
  const c = idx % n;
  const out: number[] = [];
  if (r > 0) out.push(idx - n);
  if (r < n - 1) out.push(idx + n);
  if (c > 0) out.push(idx - 1);
  if (c < n - 1) out.push(idx + 1);
  return out;
}

/** Connected groups of cells for which `sea` equals `value`. */
function groups(sea: readonly boolean[], n: number, value: boolean): number[][] {
  const seen = new Set<number>();
  const out: number[][] = [];
  sea.forEach((v, start) => {
    if (v !== value || seen.has(start)) return;
    const group = new Set([start]);
    for (const idx of group) {
      for (const next of neighbours(idx, n)) if (sea[next] === value) group.add(next);
    }
    for (const idx of group) seen.add(idx);
    out.push([...group]);
  });
  return out;
}

function hasSeaBlock(sea: readonly boolean[], n: number): boolean {
  return sea.some((_, i) => i % n < n - 1 && sea[i] && sea[i + 1] && sea[i + n] && sea[i + n + 1]);
}

/** Grows a connected sea without 2×2 blocks until every island is small enough. */
function drawLayout(n: number, rng: () => number): number[][] | null {
  const sea = Array<boolean>(n * n).fill(false);
  sea[Math.floor(rng() * sea.length)] = true;
  for (;;) {
    const islands = groups(sea, n, false);
    if (islands.every((island) => island.length <= MAX_ISLAND)) return islands;
    const options = sea.flatMap((isSea, i) => {
      if (isSea || !neighbours(i, n).some((j) => sea[j])) return [];
      const next = sea.slice();
      next[i] = true;
      return hasSeaBlock(next, n) ? [] : [i];
    });
    if (options.length === 0) return null;
    sea[options[Math.floor(rng() * options.length)]!] = true;
  }
}

/** Derives the clues from a finished layout, so every puzzle has a solution. */
export function generateNurikabe(n: number, rng: () => number = Math.random): NurikabePuzzle {
  let islands = drawLayout(n, rng);
  while (!islands) islands = drawLayout(n, rng);
  const clues = new Map<string, number>();
  for (const island of islands) {
    const idx = island[Math.floor(rng() * island.length)]!;
    clues.set(`${Math.floor(idx / n)},${idx % n}`, island.length);
  }
  return { n, clues };
}

/** The first broken rule as a message for the player, or `null` when solved. */
export function nurikabeError(puzzle: NurikabePuzzle, sea: readonly boolean[]): string | null {
  const { n, clues } = puzzle;
  if (groups(sea, n, true).length > 1) return "Meer muss zusammenhängen.";
  if (hasSeaBlock(sea, n)) return "Keine 2×2-Meer-Blöcke.";
  for (const island of groups(sea, n, false)) {
    const keys = island.map((i) => `${Math.floor(i / n)},${i % n}`).filter((k) => clues.has(k));
    const [key] = keys;
    if (key === undefined) return "Jede Insel braucht eine Zahl.";
    if (keys.length > 1) return "Zwei Zahlen dürfen nicht auf derselben Insel liegen.";
    const [r = 0, c = 0] = key.split(",").map(Number);
    const size = clues.get(key);
    if (island.length !== size) {
      return `Insel in Zeile ${r + 1}, Spalte ${c + 1}: Größe ${island.length}, erwartet ${size}.`;
    }
  }
  return null;
}
