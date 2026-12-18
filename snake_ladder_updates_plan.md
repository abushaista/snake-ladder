# Plan: Highlight Active Pawn Position & Apply `SnakesLadders` Mapping

## Goal Description
Update the 10×10 serpentine Snake & Ladder game to:
1. **Highlight the current pawn's position on the board**: Visually emphasize the tile containing the active turn player's pawn (not just the token itself) so players can immediately locate whose turn it is and where they stand.
2. **Use the exact `SnakesLadders` tuple configuration**:
   ```ts
   [[2, 38], [7, 14], [8, 31], [15, 26], [28, 84], [16, 6], [40, 11], [62, 19], [64, 60], [99, 80]]
   ```
   where `[from, to]` teleports a pawn from `from` to `to` (ladders when `to > from`, snakes when `to < from`).
3. **Display destination index `to` inside the `from` square**: Render `to` inside the `from` tile using **green text for ladders** and **red text for snakes**, visible across desktop and mobile viewports.

---

## Proposed Changes

### 1. Board Configuration (`src/constants/`)

#### [MODIFY] [boardConfig.ts](src/constants/boardConfig.ts)
- Define the exact source-of-truth tuple array `SNAKES_LADDERS`:
  ```ts
  export const SNAKES_LADDERS: readonly [number, number][] = [
    [2, 38],
    [7, 14],
    [8, 31],
    [15, 26],
    [28, 84],
    [16, 6],
    [40, 11],
    [62, 19],
    [64, 60],
    [99, 80],
  ]
  ```
- Derive `JUMP_LINKS: readonly JumpLink[]` directly from `SNAKES_LADDERS` (`kind: to > from ? 'ladder' : 'snake'`), assigning green-toned ladder palettes (`#15803d` / `#4ade80`) and red-toned snake palettes (`#dc2626` / `#fca5a5`) so the SVG overlay matches the red/green text convention.
- Keep `JUMP_BY_START` mapped by `link.from`.

---

### 2. Board Molecules & Organisms (`src/components/`)

#### [MODIFY] [BoardSquare.tsx](src/components/molecules/BoardSquare/BoardSquare.tsx)
- Detect whether the active player's pawn is currently on this square:
  ```tsx
  const activePlayerOnSquare = players.find((player) => player.id === activePlayerId)
  const isCurrentPawnSquare = activePlayerOnSquare !== undefined
  ```
- Add `mol-board-square--current-pawn` class, `data-active-pawn={isCurrentPawnSquare ? 'true' : undefined}`, and inline CSS variable `--active-pawn-color: activePlayerOnSquare.color` when `isCurrentPawnSquare` is true so the tile highlight uses the current player's token color.
- Update the jump destination display inside the `from` square to show the destination index `to` directly (`label={String(jumpFromHere.to)}`) with clear accessible title/aria-label (`Ladder to ${jumpFromHere.to}` / `Snake to ${jumpFromHere.to}`).

#### [MODIFY] [GameBoard.tsx](src/components/organisms/GameBoard/GameBoard.tsx)
- No structural change needed beyond passing `players` and `activePlayerId` (already passed to `BoardSquare`), ensuring `activePlayerId` stays synced with the active turn player during idle, rolling, moving, and jumping phases.

---

### 3. Styling & Visual Hierarchy (`src/index.css`)

#### [MODIFY] [index.css](src/index.css)
- **Active pawn square highlight**:
  - Add `.mol-board-square--current-pawn` with a high-contrast inset ring (`box-shadow: inset 0 0 0 3px var(--active-pawn-color, #2563eb)`), elevated `z-index: 1`, and subtle highlight glow/tint so the current pawn's square stands out clearly on the board.
- **Red / Green destination text**:
  - Update `--ladder-text` to crisp green (`#15803d`) and `--ladder-bg` to `#dcfce7` (or clean high-contrast green pill/text), and `--snake-text` to crisp red (`#dc2626`) and `--snake-bg` to `#fee2e2`.
  - Update `.tpl-legend-swatch--ladder` (green) and `.tpl-legend-swatch--snake` (red) to match.
  - Keep `.mol-board-square__jump` visible on mobile (`max-width: 520px`) instead of hiding it, adjusting font size so destination indices remain readable at narrow widths.

---

## Verification Plan

### Automated Tests & Static Checks
1. Run `pnpm run lint` and `pnpm run build` (`tsc -b && vite build`) to confirm zero TypeScript or ESLint issues.
2. Run a Node/Vite SSR verification check asserting:
   - `SNAKES_LADDERS` produces 5 ladders (`2→38`, `7→14`, `8→31`, `15→26`, `28→84`) and 5 snakes (`16→6`, `40→11`, `62→19`, `64→60`, `99→80`).
   - All 20 `from`/`to` square indices are unique and within `2..99`.
   - `JUMP_BY_START` resolves every `[from, to]` tuple accurately.

### Manual Verification
1. Start the app with `pnpm dev` and open it in the browser:
   - Confirm Square 1 starts highlighted as the active pawn's square (colored ring around Square 1 matching Player 1's color).
   - Roll the die and watch the highlight move square-by-square along with the active pawn, then switch to the next player's square at turn end.
   - Verify the `from` squares (`2, 7, 8, 15, 28` in green; `16, 40, 62, 64, 99` in red) display their `to` destination numbers (`38, 14, 31, 26, 84` and `6, 11, 19, 60, 80`) and teleport pawns accurately when landed on.
