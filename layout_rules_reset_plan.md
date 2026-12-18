# Plan: Divisibility Rules Info, Reset Button & Balanced Layout

## Goal Description
Refine the Snake & Ladder UI into a cohesive, balanced layout while adding:
1. **Divisibility Rules Info**: Clearly display all active position-formatting rules (`3 → foo`, `4 → baz`, `5 → bar`, `7 → jazz`, `9 → huzz`) with live highlighting whenever the current pawn position triggers one or more divisors, plus a short note explaining concatenation (e.g., `15 → foobar`).
2. **Prominent Reset Button**: Provide an immediately accessible **Reset** button (alongside **Match Setup**) in the top header bar that resets pawns to Square 1, clears move history, and cancels any in-flight move animation.
3. **Proper Responsive Layout**: Rebalance the header, board column, and sidebar hierarchy so controls, board, position readout, divisibility rules, players, and move log align cleanly on desktop and stack gracefully on tablet/mobile.

---

## Layout Overview

```mermaid
flowchart TD
    Header["Header Bar: Title & Subtitle | Legend (Ladder/Snake) + Match Setup + Reset"]
    Header --> LeftCol["Left Column (max 620px)"]
    Header --> RightCol["Right Sidebar (360px)"]

    LeftCol --> Board["10x10 Serpentine GameBoard"]
    LeftCol --> FooterCard["Board Footer Card: PositionDisplay + DivisibilityRulesInfo"]

    RightCol --> ControlsCard["Move Controls Card (1-6 Input + Move + Roll Random Dice + Status)"]
    RightCol --> PlayersCard["Players Scoreboard Card"]
    RightCol --> HistoryCard["Move Log Card (Scrollable)"]
```

---

## Proposed Changes

### 1. Molecules (`src/components/molecules/`)

#### [NEW] [DivisibilityRulesInfo.tsx](src/components/molecules/DivisibilityRulesInfo/DivisibilityRulesInfo.tsx)
- Reads `POSITION_DIVISOR_RULES` from [formatPosition.ts](src/utils/formatPosition.ts) (`3: foo`, `4: baz`, `5: bar`, `7: jazz`, `9: huzz`).
- Accepts `position: number` so each rule chip highlights (`is-matched`) when `position % divisor === 0`.
- Renders a compact header (`Divisibility Rules`), the 5 divisor chips (`3 → foo`, `4 → baz`, `5 → bar`, `7 → jazz`, `9 → huzz`), and a 1-line helper note (`Matching divisors combine in order, e.g. 15 → foobar, 9 → foohuzz`).

#### [MODIFY] [PositionDisplay.tsx](src/components/molecules/PositionDisplay/PositionDisplay.tsx)
- Keep displaying the formatted position value (`formatPawnPosition(position)`) instead of the raw index, styled as the top half of the unified board-footer panel directly below the board.

---

### 2. Organisms (`src/components/organisms/`)

#### [NEW] [MoveLog.tsx](src/components/organisms/MoveLog/MoveLog.tsx)
- Extract the scrollable Move Log section out of `ControlPanel` into its own clean organism card so the sidebar cards (**Move Controls**, **Players**, **Move Log**) have uniform spacing and clean visual hierarchy.

#### [MODIFY] [ControlPanel.tsx](src/components/organisms/ControlPanel/ControlPanel.tsx)
- Focus strictly on the turn controls: `MoveControls` (1–6 input + **Move** + **Roll Random Dice**) and the live status banner, removing the duplicated mid-panel Restart/Setup row now elevated to the header bar.

---

### 3. Template & Page (`src/components/templates/`, `src/components/pages/`)

#### [MODIFY] [GameLayout.tsx](src/components/templates/GameLayout/GameLayout.tsx)
- Add a `headerActions?: ReactNode` slot on the right side of the header bar (next to the Snake/Ladder legend) for **Match Setup** and **Reset**.
- Accept `sidebar: ReactNode` (or ordered `controls`, `scoreboard`, `history` slots) so the right column renders **Controls → Players → Move Log** in clean card order.
- Keep `boardFooter?: ReactNode` directly below `board` in the left column.

#### [MODIFY] [SnakeLadderPage.tsx](src/components/pages/SnakeLadderPage/SnakeLadderPage.tsx)
- Pass **Match Setup** and **Reset** `Button` atoms into `GameLayout`'s `headerActions` slot (`onClick={() => startNewGame(config)}` for **Reset**).
- Render `<div className="org-board-footer">` containing `PositionDisplay` and `DivisibilityRulesInfo` inside `boardFooter`.
- Render `ControlPanel`, `Scoreboard`, and `MoveLog` in the sidebar.

---

### 4. Styles (`src/index.css`)

#### [MODIFY] [index.css](src/index.css)
- Upgrade `.tpl-game-layout` (`max-width: 1180px`) and header bar styling (clean surface/divider alignment, right-aligned legend + action buttons with proper wrapping on narrow screens).
- Balance `.tpl-game-layout__main` (`grid-template-columns: minmax(0, 1fr) 360px; gap: 24px;`) with `max-width: 620px` on both `.org-game-board` and `.org-board-footer`.
- Style `.org-board-footer` (unified card combining `PositionDisplay` + divider + `DivisibilityRulesInfo`), `.mol-rules-info__grid` (5 even rule chips with active highlight state `.mol-rule-chip--active`), and `.org-move-log` card.
- Ensure crisp responsive stacking at `<= 960px` and `<= 520px`.

---

## Verification Plan

### Automated Tests & Static Checks
1. Run `pnpm run lint` and `pnpm run build` (`tsc -b && vite build`) to confirm zero lint or TypeScript errors.
2. Extend and run the Node + Vite SSR assertion script verifying:
   - The top header renders a **Reset** button and **Match Setup** button.
   - `DivisibilityRulesInfo` renders all 5 rules (`3`, `foo`; `4`, `baz`; `5`, `bar`; `7`, `jazz`; `9`, `huzz`) and marks matching rules active (e.g., at `position={15}`, `3` and `5` are active while `4`, `7`, `9` are inactive).
   - `PositionDisplay` and `DivisibilityRulesInfo` render directly below `GameBoard`.

### Manual Verification
1. Start the app with `pnpm dev`.
2. Inspect desktop and narrower viewports to confirm aligned board + footer card on the left and Controls → Players → Move Log cards on the right.
3. Move to squares divisible by `3`, `4`, `5`, `7`, `9`, and `15` to confirm the matching rule chips highlight live alongside the formatted position text.
4. Click **Reset** in the header and confirm pawns return to Square 1, position resets to `1`, and Move Log clears.
