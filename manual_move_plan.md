# Plan: Manual Move Input (1–6 Text Box & "Move") + Position Display

## Goal Description
Update the 10×10 Snake & Ladder game with two additions:
1. **Manual Move Input**: Replace random human dice rolling with a text box accepting any whole number from `1` to `6` and a **"Move"** button. Submitting moves the active pawn forward by the indicated steps and traverses any snake or ladder at the destination square.
2. **Position Display Below the Board**: Render the active pawn's current position index as text directly below the board, substituting concatenated labels whenever the index is divisible by the configured divisors instead of showing the raw index:
   - `3` → `"foo"`
   - `4` → `"baz"`
   - `5` → `"bar"`
   - `7` → `"jazz"`
   - `9` → `"huzz"`
   - Otherwise → the numeric index itself (e.g., `1` → `"1"`, `15` → `"foobar"`, `9` → `"foohuzz"`, `12` → `"foobaz"`, `100` → `"bazbar"`).

---

## User Review Required

> [!IMPORTANT]
> **Control replacement & 1-Player default**
> - Human turns use the **text box (`1–6`) + "Move" button** (and pressing `Enter` in the text box submits the move). The random "Roll Die" button and global `Space` roll shortcut are removed.
> - **1 Player (Solo)** is enabled as the default mode (`DEFAULT_GAME_CONFIG: { playerCount: 1, includeCpu: false, ... }`), while `2`, `3`, or `4` players remain selectable in **Match Setup**.

---

## Proposed Changes

### 1. Board Config & Position Formatting Utility (`src/constants/`, `src/utils/`)

#### [MODIFY] [boardConfig.ts](src/constants/boardConfig.ts)
- Set `DEFAULT_GAME_CONFIG` to start with **1 Player** by default:
  ```ts
  export const DEFAULT_GAME_CONFIG: GameConfig = {
    playerCount: 1,
    includeCpu: false,
    winRule: 'bounce-back',
    bonusTurnOnSix: true,
  }
  ```

#### [NEW] [formatPosition.ts](src/utils/formatPosition.ts)
- Pure, data-driven divisor formatter:
  ```ts
  export const POSITION_DIVISOR_RULES: readonly [number, string][] = [
    [3, 'foo'],
    [4, 'baz'],
    [5, 'bar'],
    [7, 'jazz'],
    [9, 'huzz'],
  ]

  export function formatPawnPosition(index: number): string {
    let result = ''
    for (const [divisor, label] of POSITION_DIVISOR_RULES) {
      if (index % divisor === 0) {
        result += label
      }
    }
    return result || String(index)
  }
  ```

---

### 2. Game State Hook (`src/hooks/`)

#### [MODIFY] [useSnakeLadderGame.ts](src/hooks/useSnakeLadderGame.ts)
- Replace `rollDice()` with `moveCurrentPlayer(steps: number)`:
  - Guard against invalid values (`!Number.isInteger(steps) || steps < 1 || steps > 6`), non-`idle` phases, or finished games.
  - Set `diceValue` to `steps` so `DiceFace` reflects the chosen step count.
  - Compute the path via `computeMovePath(player.position, steps, config.winRule)`, animate square-by-square movement, and traverse `JUMP_BY_START.get(finalBeforeJump)` when landing on a snake or ladder.
  - Update status/log wording to reflect manual moves (`"Player 1 moved 3: 1 → 4"`, `"Enter 1–6 and click Move!"`).
- Keep automatic CPU turns (when playing against CPU) invoking `moveCurrentPlayer(Math.floor(Math.random() * 6) + 1)`.

---

### 3. Atoms (`src/components/atoms/`)

#### [NEW] [TextInput.tsx](src/components/atoms/TextInput/TextInput.tsx)
- Reusable text input atom supporting `hasError?: boolean` and standard `<input>` attributes.

---

### 4. Molecules (`src/components/molecules/`)

#### [NEW] [MoveControls.tsx](src/components/molecules/MoveControls/MoveControls.tsx)
- Composes `DiceFace`, `TextInput`, and `Button` inside a `<form>`:
  - Text box (`type="text"`, `inputMode="numeric"`, `maxLength={2}`, `placeholder="1–6"`, `aria-label="Enter steps between 1 and 6"`) paired with a **"Move"** button.
  - Strictly validates trimmed text against `/^[1-6]$/`. Invalid submissions display an inline error message (`"Enter a whole number between 1 and 6."`) without moving the pawn; valid submissions call `onMove(Number(trimmed))` and clear the text box.
  - Live-updates `DiceFace` when a valid `1–6` digit is typed and disables controls during animation or CPU turns.

#### [NEW] [PositionDisplay.tsx](src/components/molecules/PositionDisplay/PositionDisplay.tsx)
- Renders the active pawn's formatted position text directly below the board using `formatPawnPosition(position)`:
  - Displays e.g. `Current Position:` followed strictly by the formatted output (`"1"`, `"foo"`, `"baz"`, `"bar"`, `"foobar"`, `"foohuzz"`, etc.) **instead of** the raw index when divisible.

#### [DELETE] [DiceRoller.tsx](src/components/molecules/DiceRoller/DiceRoller.tsx)
- Remove replaced random-only `DiceRoller` molecule.

#### [MODIFY] [GameSettingsForm.tsx](src/components/molecules/GameSettingsForm/GameSettingsForm.tsx)
- Add `1` Player option (`[1, 2, 3, 4]`), hiding the Solo vs CPU toggle when `playerCount === 1`.

---

### 5. Organisms, Template & Page (`src/components/`)

#### [MODIFY] [ControlPanel.tsx](src/components/organisms/ControlPanel/ControlPanel.tsx)
- Swap `DiceRoller` / `onRoll` for `MoveControls` / `onMove: (steps: number) => void`.

#### [MODIFY] [GameLayout.tsx](src/components/templates/GameLayout/GameLayout.tsx)
- Add a `boardFooter?: ReactNode` slot rendered directly below the `board` inside `.tpl-game-layout__board-col` (with vertical flex stacking).

#### [MODIFY] [SnakeLadderPage.tsx](src/components/pages/SnakeLadderPage/SnakeLadderPage.tsx)
- Pass `onMove={moveCurrentPlayer}` to `ControlPanel` and remove the global `Space` key auto-roll listener.
- Pass `<PositionDisplay playerName={currentPlayer.name} playerColor={currentPlayer.color} position={currentPlayer.position} />` into `GameLayout`'s `boardFooter` slot so it renders directly below the board.

---

### 6. Styles (`src/index.css`)

#### [MODIFY] [index.css](src/index.css)
- Stack `.tpl-game-layout__board-col` vertically (`flex-direction: column; align-items: center; gap: 12px;`) so `PositionDisplay` sits cleanly underneath the board matching its width.
- Add styles for `.atom-input`, `.atom-input--error`, `.mol-move-controls`, and `.mol-position-display`.

---

## Verification Plan

### Automated Tests & Static Checks
1. Run `pnpm run lint` and `pnpm run build` (`tsc -b && vite build`) to confirm zero lint or TypeScript errors.
2. Run a Node + Vite SSR verification script asserting:
   - `formatPawnPosition` outputs exact expected strings across key cases:
     - `1 -> "1"`, `2 -> "2"`, `3 -> "foo"`, `4 -> "baz"`, `5 -> "bar"`, `7 -> "jazz"`, `9 -> "foohuzz"`, `12 -> "foobaz"`, `15 -> "foobar"`, `21 -> "foojazz"`, `35 -> "barjazz"`, `36 -> "foobazhuzz"`, `45 -> "foobarhuzz"`, `60 -> "foobazbar"`, `100 -> "bazbar"`.
   - `MoveControls` renders a text input and `"Move"` button.
   - `PositionDisplay` renders `"foobar"` (and not `"15"`) when `position={15}`, and `"foohuzz"` when `position={9}`.

### Manual Verification
1. Start the app with `pnpm dev`.
2. Verify `PositionDisplay` appears below the board showing `1` initially.
3. Enter `2` in the text box and click **Move** (1 → 3): confirm the display below the board updates to `foo`.
4. Test `1` from `1` (lands on `2` → climbs ladder to `38`), invalid inputs (`0`, `7`, `abc`), and landing on a snake (`40` → `11`, `16` → `6`).
