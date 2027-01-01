# Quick-Wins — automatisch anwenden

Nur die hier gelisteten Änderungen darf der Skill automatisch ins Working-Tree schreiben. Alles andere → nur Befund im Report. Vor jeder Aktion prüfen, ob die Bedingung noch zutrifft (Idempotenz).

---

## QW-1: oxfmt-Formatierung

**Bedingung**: Datei wurde im Audit gelesen oder verändert.

**Aktion**: `bunx oxfmt <files>` als letzter Schritt nach allen anderen Quick-Wins (vorher `bunx oxlint --fix <files>` für safe Lint-Fixes).

**Risiko**: keins — pre-commit-Hook (lint-staged → `oxlint --fix` + `oxfmt`) würde das ohnehin tun.

---

## QW-2: Fehlende `aria-label` an Icon-Buttons

**Bedingung**:

- `<IconButton ...>` oder `<button ...>` mit ausschließlich Icon-/SVG-Inhalt (keine sichtbare Textbeschriftung)
- Kein `aria-label`, `aria-labelledby`, `title` attribut gesetzt

**Aktion**: `aria-label="<Default>"` einfügen. Default aus Kontext ableiten:

- Wenn umgebende Funktion `pause`, `reset`, `restart`, `close`, `help`, `settings` heißt → entsprechendes deutsches Label („Pause", „Zurücksetzen", „Neu starten", „Schließen", „Hilfe", „Einstellungen").
- Wenn `onClick={...handleX}` → aus `handleX` ableiten (camelCase → Wörter).
- Wenn unklar → **kein** Quick-Win, nur Befund.

**Risiko**: niedrig wenn Default eindeutig.

---

## QW-3: `<button>` → `<Button>` Migration (nur einfache Fälle)

**Bedingung**:

- Nativer `<button>` in einer Game-Component
- Verwendet nur Standard-Tailwind-Klassen die `<Button>` ebenfalls bietet
- Kein `type="submit"` (Formular-Sonderfall)
- Kein komplexes Children (z.B. mehrere geschachtelte Wrapper)

**Aktion**:

1. Import ergänzen: `import Button from './ui/Button';` (relativer Pfad, **default export**, anpassen je nach Datei-Tiefe — z.B. `'../components/ui/Button'` aus `src/pages/`).
2. `<button className="..." onClick={...}>Text</button>` → `<Button onClick={...} variant="primary">Text</Button>`
3. Variant-Wahl: Wenn Klassen `bg-primary`/`bg-cyan` enthalten → `primary`; `bg-accent`/`bg-orange` → `accent`; `bg-red`/`bg-danger` → `danger`; `bg-green`/`bg-success` → `success`; sonst → **kein** Quick-Win.

**Risiko**: mittel — bei Unsicherheit ÜBERSPRINGEN, als Befund melden.

---

## QW-4: `GameLayout`-`description` aufwerten

**Bedingung**:

- Spiel rendert `<GameLayout title="..." description={...}>` oder `description="..."`
- Beschreibung ist `undefined`, leerer String, oder < 60 Zeichen
- Eintrag in `gamesCatalog.ts` hat eine längere `description`

**Aktion**:

- Die längere Beschreibung aus dem Katalog einsetzen, ergänzt um einen Steuerungshinweis („Wische oder Pfeiltasten").
- Wenn Catalog-Description auch < 60 Zeichen → **kein** Quick-Win, Befund.

**Risiko**: niedrig.

---

## Reihenfolge

1. QW-2 bis QW-4 in beliebiger Reihenfolge anwenden.
2. **Zum Schluss** QW-1 (oxfmt) über alle veränderten Dateien.

## Was NICHT als Quick-Win

- Farbklassen ersetzen → In den Spielen sind gesättigte Paletten Spielzustand und bleiben literal (`CLAUDE.md`), nur Chrome nutzt Tokens. Den Unterschied sieht man erst im Browser.
- Leere Test-Dateien (`it.todo`) oder ein `AriaLive` ohne Nachricht anlegen → sieht erledigt aus, prüft und sagt aber nichts. Im Report als Lücke nennen.
- Eigene `Sheet`-Implementierung durch `Sheet`-Komponente ersetzen → Architektur-Refactor, riskant.
- Storage-Migration `localStorage.getItem` → `useLocalStorage` → Logik-Änderung, riskant.
- WASD-Keys ergänzen → Pattern unterschiedlich pro Spiel, im Report empfehlen.
- Komponenten splitten (z.B. DiceRoller) → Architektur, im Report empfehlen.
- Eigene CSS-Klassen entfernen und durch Tailwind ersetzen → Verhalten kann brechen.
- Magic-Number-Konstanten extrahieren → Stilfrage.
- `useMemo`/`useCallback` einfügen → Performance-Annahme, kein automatischer Fix.
