import {
  BOARD_SIZE,
  CELL_SVG_SIZE,
  TOTAL_SQUARES,
} from '../constants/boardConfig'
import type { SquareCoord, WinRule } from '../types/game'

/**
 * Computes serpentine coordinates for a square in 1..100.
 * Square 1 sits at the bottom-left (visualRow 9, col 0) and
 * Square 100 sits at the top-left (visualRow 0, col 0).
 */
export function getSquareCoords(square: number): SquareCoord {
  const clamped = Math.max(1, Math.min(TOTAL_SQUARES, square))
  const zeroBased = clamped - 1
  const logicalRow = Math.floor(zeroBased / BOARD_SIZE)
  const visualRow = BOARD_SIZE - 1 - logicalRow
  const indexInRow = zeroBased % BOARD_SIZE
  const isEvenLogicalRow = logicalRow % 2 === 0
  const col = isEvenLogicalRow ? indexInRow : BOARD_SIZE - 1 - indexInRow

  return {
    square: clamped,
    logicalRow,
    visualRow,
    col,
    xCenter: col * CELL_SVG_SIZE + CELL_SVG_SIZE / 2,
    yCenter: visualRow * CELL_SVG_SIZE + CELL_SVG_SIZE / 2,
    isRowEndTurn: indexInRow === BOARD_SIZE - 1 && clamped < TOTAL_SQUARES,
    flowDirection: isEvenLogicalRow ? 'right' : 'left',
  }
}

/**
 * Returns all 100 square numbers ordered top-to-bottom, left-to-right
 * for rendering directly inside a 10x10 CSS Grid.
 */
export function buildSerpentineGridCells(): SquareCoord[] {
  const cells: SquareCoord[] = []

  for (let visualRow = 0; visualRow < BOARD_SIZE; visualRow++) {
    const logicalRow = BOARD_SIZE - 1 - visualRow
    const isEvenLogicalRow = logicalRow % 2 === 0

    for (let col = 0; col < BOARD_SIZE; col++) {
      const indexInRow = isEvenLogicalRow ? col : BOARD_SIZE - 1 - col
      const square = logicalRow * BOARD_SIZE + indexInRow + 1
      cells.push(getSquareCoords(square))
    }
  }

  return cells
}

/**
 * Computes the step-by-step path of square numbers for a roll,
 * respecting the selected win rule at square 100.
 */
export function computeMovePath(
  startSquare: number,
  roll: number,
  winRule: WinRule,
): { path: number[]; finalBeforeJump: number; bounced: boolean } {
  const rawTarget = startSquare + roll

  if (rawTarget <= TOTAL_SQUARES) {
    const path: number[] = []
    for (let sq = startSquare + 1; sq <= rawTarget; sq++) {
      path.push(sq)
    }
    return { path, finalBeforeJump: rawTarget, bounced: false }
  }

  if (winRule === 'exact-stay') {
    return { path: [], finalBeforeJump: startSquare, bounced: false }
  }

  // Bounce-back rule: step forward up to 100, then bounce backward for remaining steps
  const path: number[] = []
  for (let sq = startSquare + 1; sq <= TOTAL_SQUARES; sq++) {
    path.push(sq)
  }
  const excess = rawTarget - TOTAL_SQUARES
  for (let step = 1; step <= excess; step++) {
    path.push(TOTAL_SQUARES - step)
  }

  const finalSquare = TOTAL_SQUARES - excess
  return { path, finalBeforeJump: finalSquare, bounced: true }
}
