import { useCallback, useEffect, useState } from "react";
import { useVibration } from "../hooks/useVibration";
import { STORAGE_KEYS } from "../lib/constants";
import { generateNurikabe, nurikabeError, type NurikabePuzzle } from "../lib/nurikabe";
import { type NurikabeSize, NurikabeSizeSchema } from "../lib/persistedSchemas";
import { useGameSfx } from "../lib/useGameSfx";
import { useLocalStorage } from "../lib/useLocalStorage";
import AriaLive from "./AriaLive";
import Button from "./ui/Button";

const SIZES: readonly NurikabeSize[] = [5, 7, 9];

export default function NurikabeGame() {
  const [size, setSize] = useLocalStorage<NurikabeSize>(
    STORAGE_KEYS.NURIKABE_SIZE,
    NurikabeSizeSchema,
    5,
  );
  const [puzzle, setPuzzle] = useState<NurikabePuzzle>(() => generateNurikabe(size));
  const [state, setState] = useState<number[][]>(() =>
    Array.from({ length: size }, () => Array<number>(size).fill(0)),
  );
  const [announcement, setAnnouncement] = useState(
    "Klicke leere Felder, um Meer zu setzen. Inseln = Zahlen.",
  );

  const sfx = useGameSfx();
  const { vibrate } = useVibration();

  const restart = useCallback((n: NurikabeSize) => {
    const next = generateNurikabe(n);
    setPuzzle(next);
    setState(Array.from({ length: n }, () => Array<number>(n).fill(0)));
    setAnnouncement(`Neues ${n}×${n}-Rätsel.`);
  }, []);

  useEffect(() => {
    if (puzzle.n !== size) restart(size);
  }, [size, puzzle.n, restart]);

  const toggleCell = useCallback(
    (r: number, c: number) => {
      if (puzzle.clues.has(`${r},${c}`)) return;
      vibrate(15);
      setState((s) => {
        const next = s.map((row) => [...row]);
        const row = next[r];
        if (!row) return s;
        row[c] = row[c] === 1 ? 0 : 1;
        return next;
      });
    },
    [puzzle.clues, vibrate],
  );

  const check = useCallback(() => {
    const error = nurikabeError(
      puzzle,
      state.flatMap((row) => row.map((v) => v === 1)),
    );
    if (error) {
      setAnnouncement(error);
      sfx.error();
      return;
    }
    setAnnouncement("Gelöst! Alle Regeln erfüllt.");
    sfx.win();
    vibrate([60, 40, 120]);
  }, [puzzle, state, sfx, vibrate]);

  return (
    <div className="flex flex-col items-center gap-3 pb-4">
      <AriaLive visible message={announcement} />

      <div className="flex flex-wrap items-center justify-center gap-2">
        <label className="flex items-center gap-2 text-sm text-surface-700 dark:text-surface-200">
          Größe:
          <select
            value={size}
            onChange={(e) => {
              const next = Number(e.target.value) as NurikabeSize;
              setSize(next);
              restart(next);
            }}
            className="min-h-11 rounded-lg border border-surface-300 bg-surface-50 px-3 text-sm dark:border-surface-700 dark:bg-surface-900"
          >
            {SIZES.map((n) => (
              <option key={n} value={n}>
                {n}×{n}
              </option>
            ))}
          </select>
        </label>
        <Button variant="secondary" size="sm" onClick={() => restart(size)}>
          Neues Rätsel
        </Button>
        <Button variant="ghost" size="sm" onClick={check}>
          Prüfen
        </Button>
      </div>

      <div
        className="grid gap-1 rounded-2xl bg-slate-900 p-2 dark:bg-slate-950"
        role="group"
        aria-label="Nurikabe-Spielfeld"
        style={{ gridTemplateColumns: `repeat(${puzzle.n}, 44px)` }}
      >
        {Array.from({ length: puzzle.n }).flatMap((_, r) =>
          Array.from({ length: puzzle.n }).map((__, c) => {
            const key = `${r},${c}`;
            const clue = puzzle.clues.get(key);
            const isSea = state[r]?.[c] === 1;
            if (clue !== undefined) {
              return (
                <div
                  key={key}
                  role="img"
                  aria-label={`Insel-Hinweis ${clue} bei ${r + 1},${c + 1}`}
                  className="flex aspect-square items-center justify-center rounded-md bg-amber-300 text-base font-bold text-slate-900"
                >
                  {clue}
                </div>
              );
            }
            return (
              <button
                key={key}
                type="button"
                onClick={() => toggleCell(r, c)}
                aria-label={`Feld ${r + 1},${c + 1}: ${isSea ? "Meer" : "leer"}`}
                aria-pressed={isSea}
                className={`flex aspect-square items-center justify-center rounded-md text-base font-bold ${
                  isSea
                    ? "bg-sky-700 text-sky-100"
                    : "bg-surface-100 text-surface-900 dark:bg-surface-700 dark:text-surface-100"
                }`}
              >
                {isSea ? "~" : ""}
              </button>
            );
          }),
        )}
      </div>

      <p className="max-w-md text-center text-xs text-surface-500 dark:text-surface-400">
        Klicke leere Felder, um sie zu Meer zu machen. Alle Meer-Zellen müssen zusammenhängen, keine
        2×2-Meer-Blöcke. Jede Zahl ist die Größe ihrer weißen Insel.
      </p>
    </div>
  );
}
