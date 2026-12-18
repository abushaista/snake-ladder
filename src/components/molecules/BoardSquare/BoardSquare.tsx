import type { CSSProperties } from 'react'
import type { JumpLink, Player, SquareCoord } from '../../../types/game'
import { Badge } from '../../atoms/Badge/Badge'
import { PlayerToken } from '../../atoms/PlayerToken/PlayerToken'
import { SquareNumber } from '../../atoms/SquareNumber/SquareNumber'

export interface BoardSquareProps {
  coord: SquareCoord
  players: readonly Player[]
  activePlayerId: string
  jumpFromHere?: JumpLink
  isHighlightedJump?: boolean
}

type BoardSquareStyle = CSSProperties & {
  '--active-pawn-color'?: string
}

export function BoardSquare({
  coord,
  players,
  activePlayerId,
  jumpFromHere,
  isHighlightedJump = false,
}: BoardSquareProps) {
  const { square, visualRow, col, isRowEndTurn, flowDirection } = coord
  const isAlternatingShade = (visualRow + col) % 2 === 1
  const isStart = square === 1
  const isFinish = square === 100
  const activePlayerOnSquare = players.find(
    (player) => player.id === activePlayerId,
  )
  const isCurrentPawnSquare = activePlayerOnSquare !== undefined

  const squareClasses = [
    'mol-board-square',
    isAlternatingShade ? 'mol-board-square--shaded' : '',
    isStart ? 'mol-board-square--start' : '',
    isFinish ? 'mol-board-square--finish' : '',
    jumpFromHere?.kind === 'ladder' ? 'mol-board-square--ladder-base' : '',
    jumpFromHere?.kind === 'snake' ? 'mol-board-square--snake-head' : '',
    isCurrentPawnSquare ? 'mol-board-square--current-pawn' : '',
    isHighlightedJump ? 'mol-board-square--jump-active' : '',
  ]
    .filter(Boolean)
    .join(' ')

  const squareStyle: BoardSquareStyle | undefined = activePlayerOnSquare
    ? { '--active-pawn-color': activePlayerOnSquare.color }
    : undefined

  return (
    <div
      className={squareClasses}
      style={squareStyle}
      data-square={square}
      data-row={visualRow}
      data-col={col}
      data-active-pawn={isCurrentPawnSquare ? 'true' : undefined}
      aria-label={`Square ${square}`}
    >
      <div className="mol-board-square__header">
        <SquareNumber value={square} isStart={isStart} isFinish={isFinish} />
        {isRowEndTurn ? (
          <span className="mol-board-square__flow" aria-hidden="true" title="Path turns upward">
            ↑
          </span>
        ) : (
          <span className="mol-board-square__flow" aria-hidden="true">
            {flowDirection === 'right' ? '›' : '‹'}
          </span>
        )}
      </div>

      {jumpFromHere && (
        <div
          className="mol-board-square__jump"
          title={
            jumpFromHere.kind === 'ladder'
              ? `Ladder to square ${jumpFromHere.to}`
              : `Snake to square ${jumpFromHere.to}`
          }
          aria-label={
            jumpFromHere.kind === 'ladder'
              ? `Ladder to ${jumpFromHere.to}`
              : `Snake to ${jumpFromHere.to}`
          }
        >
          <Badge
            tone={jumpFromHere.kind}
            label={String(jumpFromHere.to)}
          />
        </div>
      )}

      {players.length > 0 && (
        <div
          className={[
            'mol-board-square__tokens',
            players.length > 1 ? 'mol-board-square__tokens--multi' : '',
          ]
            .filter(Boolean)
            .join(' ')}
        >
          {players.map((player) => (
            <PlayerToken
              key={player.id}
              shortLabel={player.shortLabel}
              color={player.color}
              playerName={player.name}
              isActive={player.id === activePlayerId}
              size={players.length > 1 ? 'sm' : 'md'}
            />
          ))}
        </div>
      )}
    </div>
  )
}
