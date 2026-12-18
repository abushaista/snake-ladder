export type JumpKind = 'ladder' | 'snake'

export interface JumpLink {
  id: string
  kind: JumpKind
  from: number
  to: number
  color: string
  accentColor: string
}

export type PlayerType = 'human' | 'cpu'

export interface Player {
  id: string
  name: string
  shortLabel: string
  color: string
  type: PlayerType
  position: number
}

export type WinRule = 'bounce-back' | 'exact-stay'

export type GamePhase = 'setup' | 'idle' | 'rolling' | 'moving' | 'jumping' | 'finished'

export interface GameConfig {
  playerCount: number
  includeCpu: boolean
  winRule: WinRule
  bonusTurnOnSix: boolean
}

export interface TurnLogEntry {
  id: string
  playerName: string
  playerColor: string
  roll: number
  from: number
  to: number
  jumpKind?: JumpKind
  jumpTo?: number
  message: string
}

export interface SquareCoord {
  square: number
  logicalRow: number
  visualRow: number
  col: number
  xCenter: number
  yCenter: number
  isRowEndTurn: boolean
  flowDirection: 'right' | 'left'
}
