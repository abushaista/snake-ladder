import type { Player } from '../../../types/game'
import { PlayerCard } from '../../molecules/PlayerCard/PlayerCard'

export interface ScoreboardProps {
  players: readonly Player[]
  activePlayerId: string
  winnerId?: string
}

export function Scoreboard({
  players,
  activePlayerId,
  winnerId,
}: ScoreboardProps) {
  return (
    <section className="org-scoreboard" aria-label="Players">
      <h2 className="org-panel-title">Players</h2>
      <div className="org-scoreboard__list">
        {players.map((player) => (
          <PlayerCard
            key={player.id}
            player={player}
            isActive={!winnerId && player.id === activePlayerId}
            isWinner={winnerId === player.id}
          />
        ))}
      </div>
    </section>
  )
}
