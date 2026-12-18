# Snake & Ladder Game — Implementation Plan

Build a 10×10 **Snake & Ladder** board game in the existing React 19 + Vite + TypeScript workspace, structured strictly with **Atomic Design** (`atoms` → `molecules` → `organisms` → `templates` → `pages`) and a **serpentine (boustrophedon)** board layout where **Square 1 is bottom-left** and **Square 100 is top-left**.

---

## 1. Serpentine 10×10 Grid Coordinate System

To guarantee exact alignment between CSS Grid tiles and the SVG snakes/ladders overlay:

- Logical row from bottom: `r = Math.floor((square - 1) / 10)` (`0` = bottom row `1–10`, `9` = top row `91–100`)
- Visual row from top (0-indexed): `visualRow = 9 - r` (`9` = bottom, `0` = top)
- Column (0-indexed left-to-right):
  - Even `r` (`0, 2, 4, 6, 8`): left-to-right → `col = (square - 1) % 10`
  - Odd `r` (`1, 3, 5, 7, 9`): right-to-left → `col = 9 - ((square - 1) % 10)`
- Verification of corners:
  - **Square 1**: `r = 0`, `visualRow = 9`, `col = 0` → **bottom-left**
  - **Square 10**: `r = 0`, `visualRow = 9`, `col = 9` → **bottom-right**
  - **Square 11**: `r = 1`, `visualRow = 8`, `col = 9` → directly above 10
  - **Square 91**: `r = 9`, `visualRow = 0`, `col = 9` → **top-right**
  - **Square 100**: `r = 9`, `visualRow = 0`, `col = 0` → **top-left**
- SVG center coordinates (on a `viewBox="0 0 1000 1000"` overlay where each tile is `100×100`):
  - `xCenter = col * 100 + 50`
  - `yCenter = visualRow * 100 + 50`

---

## 2. Atomic Design Architecture (`src/`)

### Domain Layer (Types, Constants, Helpers, State Hook)
- `src/types/game.ts` — `Player`, `JumpLink` (`snake` | `ladder`), `TurnLogEntry`, `WinRule` (`'exact-stay' | 'bounce-back'`), `GamePhase`, and `GameConfig`.
- `src/constants/boardConfig.ts` — `BOARD_SIZE = 10`, `TOTAL_SQUARES = 100`, non-overlapping ladders & snakes (no shared start/end squares, none on `1` or `100`), and player token colors/names.
- `src/utils/serpentineBoard.ts` — `getSquareCoords(square)` and `buildSerpentineGridCells()` returning the 100 squares in top-to-bottom, left-to-right CSS Grid order.
- `src/hooks/useSnakeLadderGame.ts` — Manages game setup, dice roll state, step-by-step pawn hop animation, ladder climb / snake slide transitions, CPU auto-turn (optional), exact-100 win handling, move history log, and game reset.

### Atoms (`src/components/atoms/`)
- `Button/` — Reusable button (`primary`, `secondary`, `ghost`) with disabled & focus styles.
- `SquareNumber/` — Displays tile index (`1–100`) plus subtle `START` (`1`) / `FINISH` (`100`) indicator.
- `PlayerToken/` — Circular colored game piece with player label and active-turn pulse ring.
- `DiceFace/` — Crisp 6-pip SVG die with roll tumble animation.
- `Badge/` — Small status pill for jump hints (e.g. `↑ 38`, `↓ 14`) and turn tags.

### Molecules (`src/components/molecules/`)
- `BoardSquare/` — Single grid tile combining `SquareNumber`, optional jump endpoint `Badge`, alternating board tint, and a compact layout for 1–4 `PlayerToken` atoms on the same square.
- `DiceRoller/` — Combines `DiceFace`, Roll `Button` (also supports `Space` key), and last roll result text.
- `PlayerCard/` — Combines `PlayerToken`, player name (Human / CPU), current square badge, and active-turn highlight.
- `GameSettingsForm/` — Controls for player count (`2–4`), optional CPU opponent toggle, and win rule (`Bounce back` vs `Exact roll required`).

### Organisms (`src/components/organisms/`)
- `BoardOverlaySvg/` — `1000×1000` SVG layer drawn directly over the grid:
  - **Ladders**: angled parallel rails + evenly spaced rungs computed from start/end tile centers.
  - **Snakes**: smooth cubic Bezier curves with spotted/striped body, distinct head (eyes/tongue) at the top square, and tapered tail at the destination square.
- `GameBoard/` — 10×10 CSS Grid of `BoardSquare` molecules layered beneath `BoardOverlaySvg`, keeping a responsive `1:1` square aspect ratio.
- `Scoreboard/` — Stack of `PlayerCard` molecules showing turn order and progress.
- `ControlPanel/` — `DiceRoller`, current turn status, scrollable event log (`TurnLogEntry[]`), and New Game / Reset actions.
- `WinnerModal/` — Victory overlay celebrating the winning player with match summary and Play Again button.

### Templates (`src/components/templates/`)
- `GameLayout/` — Responsive two-column tabletop layout: centered `1:1` `GameBoard` on the left/main area and `Scoreboard` + `ControlPanel` sidebar on the right (stacks cleanly on narrow viewports).

### Pages (`src/components/pages/`)
- `SnakeLadderPage/` — Wires `useSnakeLadderGame` to `GameLayout`, `GameBoard`, `Scoreboard`, `ControlPanel`, `GameSettingsForm`, and `WinnerModal`.
- `src/App.tsx` — Renders `SnakeLadderPage`.

---

## 3. Gameplay & Defaults (for confirmation)

Unless you prefer different rules, I will implement these standard defaults (and make the key ones configurable in the New Game panel):
1. **Players**: 2–4 local players, with an option for Player 2+ to be **CPU** (default: 2 players, Human vs CPU, or 2 Humans selectable before start).
2. **Movement**: Step-by-step hop animation along the serpentine path (`+1` square per ~140ms), followed by a smooth slide/climb transition when landing on a snake head or ladder base.
3. **Rolling a 6**: Grants a bonus turn (with a cap/notice if needed, or standard bonus roll).
4. **Reaching 100**: Configurable between **Bounce Back** (excess steps bounce backward from 100) and **Exact Stay** (stay in place if roll exceeds 100).

---

## 4. Verification Plan

1. **Static & Build Checks**:
   - Run `npm run lint` (ESLint) and `npm run build` (`tsc -b && vite build`) to verify strict TypeScript (`erasableSyntaxOnly`, `verbatimModuleSyntax`, `noUnusedLocals`) and clean bundling.
2. **Grid & Gameplay Verification**:
   - Inspect the rendered board in the browser (via Vite dev server) to confirm Square `1` is bottom-left, Square `10` is bottom-right, Square `11` is above `10`, and Square `100` is top-left, and verify SVG snakes/ladders align cleanly with square centers.
   - Play through dice rolls, snake/ladder triggers, and win state to verify zero console errors and smooth responsiveness on desktop and mobile widths.
