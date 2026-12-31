---
name: import-foreign-game
description: Portiert ein self-contained HTML-Spiel aus dem Ordner `todo/` in die React/TypeScript-Minispiele-App – Komponente, Page, Route, Katalog-Eintrag, Preview-SVG und Tests. Nutze diesen Skill, wenn der User sinngemäß sagt "importiere <spielname>", "port <spielname>", "übernimm <spielname> aus den foreign games" oder "füge <spielname> aus dem todo-Ordner hinzu".
---

# Foreign Game → React-Port

Quelle ist `todo/<slug>.html`: Dark-Theme mit festen Farben, `<canvas>` oder DOM-Gitter, `localStorage` für den Highscore, deutsche UI. Gibt es die Datei nicht, dem User `ls todo/` zeigen und stoppen. Steht das Spiel (auch unter anderem Namen, z. B. `tetris.html` ≈ Blockstapler) oder sein Slug schon in `src/lib/gamesCatalog.ts`, erst fragen: Variante, ersetzen oder weglassen? Nie überschreiben.

## Was ein Port anlegt

| Datei | Inhalt |
| --- | --- |
| `src/lib/<name>.ts` + `.test.ts` | Spielregeln als reine Funktionen (Zustandsübergänge, Sieg/Niederlage, Generatoren) |
| `src/components/<Name>Game.tsx` + `.test.tsx` | Oberfläche und Loop |
| `src/pages/<Name>.tsx` | `<GameLayout title="…" description="…">` um die Komponente, Muster `src/pages/Reaction.tsx` |
| `src/lib/routes.ts`, `src/lib/router.tsx` | Pfad-Konstante und `{ path: rel(ROUTES.<x>), lazy: lazyPage(() => import("../pages/<Name>.tsx")) }`, vor der `"*"`-Route |
| `src/lib/gamesCatalog.ts` | Eintrag in `GAME_INPUTS`: `to`, `title`, `description`, `preview`, `previewAlt`, `category` |
| `public/games/<slug>-preview.svg` | Skizze des Spielfelds, 640×360, Stil wie `snake-preview.svg` |
| `e2e/games.ts` | `{ path: "/<slug>", title: /<Titel>/i }`; Smoke- und No-Scroll-Test laufen darüber |
| `src/lib/constants.ts`, `src/lib/persistedSchemas.ts` | Nur bei Persistenz: Key `minispiele.<slug>.<feld>.v1` in `STORAGE_KEYS` und Zod-Schema |
| `GAMES.md` | Zeile in der Kategorie, Anzahl dort sowie in `README.md` und `CLAUDE.md` |

Slug ist kebab-case, der Titel deutsch. Die Kategorie (`logik`, `wort`, `action`, `gehirntraining`, `karten`, `werkzeuge`) ergibt sich meist aus dem `badge` in `todo/spiele.html`.

## Übersetzung

| HTML-Original | In der App |
| --- | --- |
| `<style>`, Farben, Zurück-Link, `<h1>` | Entfällt: `GameLayout` bringt Titel und Zurück mit. Chrome über Tokens, Spielfarben als literale Paletten (siehe `CLAUDE.md`) |
| `localStorage.getItem('snake-high')` | `useLocalStorage(STORAGE_KEYS.X, Schema, default)` mit neuem Key |
| Globales `addEventListener`, `setInterval`, `requestAnimationFrame`, `setTimeout` | `useEffect` mit Cleanup; ein Timer darf das Unmount nicht überleben |
| `alert()`, eigenes Ende-Overlay | `GameOverSheet`; Zwischenmeldungen über `AriaLive` (mit `visible`, wenn sie sonst nirgends stehen) |
| `new Audio(...)` mit base64 | `useGameSfx()` |
| `navigator.vibrate` | `useVibration()` |
| `touchstart` / `touchmove` | `useSwipeDetection`, `useHoldRepeat` (`src/hooks/`) oder Pointer Events |

Referenzen je Typ: Canvas `BreakoutGame`, `BubblesGame`; Gitter `SokobanGame`, `SudokuGame`; Karten `FreecellGame`; Reaktion `ReactionGame`.

Die Originale sind ungeprüft. Übernimm die Regeln nicht blind: Sind erzeugte Rätsel lösbar, wird jede gültige Lösung akzeptiert, endet jede Partie?

## Fallstricke

- Der Smoke-Test schlägt bei „Game Over“ auf der Seite an. Deutsche Texte: „Vorbei!“, „Verloren“.
- Die Seite selbst darf nicht scrollen (`e2e/no-scroll.spec.ts`), Touch-Ziele sind ≥ 44 px, das Layout trägt ab 320 px Breite.
- `react/no-array-index-key` ist nur für `src/components/*Game.tsx` aus. Neue Dateien kommen nie in die Altbestand-Liste der React-Compiler-Regeln in `.oxlintrc.json`.

## Fertig

Quality Gates aus `CLAUDE.md` grün, dann ein Commit pro Spiel (`feat: add <Titel> game`) und ein Draft-PR; mehrere Spiele kommen in einen gemeinsamen PR. `todo/<slug>.html` bleibt liegen, bis der User es löschen lässt.
