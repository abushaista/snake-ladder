import type { GameConfig, JumpLink } from '../types/game'

export const BOARD_SIZE = 10
export const TOTAL_SQUARES = 100
export const SVG_VIEWBOX_SIZE = 1000
export const CELL_SVG_SIZE = SVG_VIEWBOX_SIZE / BOARD_SIZE

export const DEFAULT_GAME_CONFIG: GameConfig = {
  playerCount: 1,
  includeCpu: false,
  winRule: 'bounce-back',
  bonusTurnOnSix: true,
}

export interface PlayerPreset {
  id: string
  defaultName: string
  shortLabel: string
  color: string
}

export const PLAYER_PRESETS: readonly PlayerPreset[] = [
  { id: 'p1', defaultName: 'Player 1', shortLabel: 'P1', color: '#e11d48' },
  { id: 'p2', defaultName: 'Player 2', shortLabel: 'P2', color: '#2563eb' },
  { id: 'p3', defaultName: 'Player 3', shortLabel: 'P3', color: '#059669' },
  { id: 'p4', defaultName: 'Player 4', shortLabel: 'P4', color: '#d97706' },
]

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

const LADDER_COLORS: readonly { color: string; accentColor: string }[] = [
  { color: '#15803d', accentColor: '#4ade80' },
  { color: '#166534', accentColor: '#86efac' },
  { color: '#047857', accentColor: '#6ee7b7' },
]

const SNAKE_COLORS: readonly { color: string; accentColor: string }[] = [
  { color: '#dc2626', accentColor: '#fca5a5' },
  { color: '#b91c1c', accentColor: '#fda4af' },
  { color: '#be123c', accentColor: '#fecdd3' },
]

export const JUMP_LINKS: readonly JumpLink[] = SNAKES_LADDERS.map(
  ([from, to], index) => {
    const isLadder = to > from
    const palette = isLadder
      ? LADDER_COLORS[index % LADDER_COLORS.length]
      : SNAKE_COLORS[index % SNAKE_COLORS.length]

    return {
      id: `${isLadder ? 'l' : 's'}-${from}-${to}`,
      kind: isLadder ? 'ladder' : 'snake',
      from,
      to,
      color: palette.color,
      accentColor: palette.accentColor,
    }
  },
)

export const JUMP_BY_START: ReadonlyMap<number, JumpLink> = new Map(
  JUMP_LINKS.map((link) => [link.from, link]),
)
