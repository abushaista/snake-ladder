import { useMemo } from 'react'
import { JUMP_BY_START } from '../../../constants/boardConfig'
import type { Player } from '../../../types/game'
import { buildSerpentineGridCells } from '../../../utils/serpentineBoard'
import { BoardSquare } from '../../molecules/BoardSquare/BoardSquare'
import { BoardOverlaySvg } from '../BoardOverlaySvg/BoardOverlaySvg'

export interface GameBoardProps {
  players: readonly Player[]
  activePlayerId: string
  activeJumpId: string | null
}

export function GameBoard({
  players,
  activePlayerId,
  activeJumpId,
}: GameBoardProps) {
  const gridCells = useMemo(() => buildSerpentineGridCells(), [])

  const playersBySquare = useMemo(() => {
    const map = new Map<number, Player[]>()
    for (const player of players) {
      const bucket = map.get(player.position)
      if (bucket) {
        bucket.push(player)
      } else {
        map.set(player.position, [player])
      }
    }
    return map
  }, [players])

  return (
    <section className="org-game-board" aria-label="10 by 10 Snake and Ladder board">
      <div className="org-game-board__grid" role="grid" aria-label="Serpentine board grid">
        {gridCells.map((coord) => {
          const jumpFromHere = JUMP_BY_START.get(coord.square)
          return (
            <BoardSquare
              key={coord.square}
              coord={coord}
              players={playersBySquare.get(coord.square) ?? []}
              activePlayerId={activePlayerId}
              jumpFromHere={jumpFromHere}
              isHighlightedJump={
                jumpFromHere !== undefined && jumpFromHere.id === activeJumpId
              }
            />
          )
        })}
      </div>
      <BoardOverlaySvg activeJumpId={activeJumpId} />
    </section>
  )
}
