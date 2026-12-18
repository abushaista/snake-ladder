import type { Player } from '../../../types/game'
import { Badge } from '../../atoms/Badge/Badge'
import { PlayerToken } from '../../atoms/PlayerToken/PlayerToken'

export interface PlayerCardProps {
  player: Player
  isActive: boolean
  isWinner: boolean
}

export function PlayerCard({ player, isActive, isWinner }: PlayerCardProps) {
  return (
    <div
      className={[
        'mol-player-card',
        isActive ? 'mol-player-card--active' : '',
        isWinner ? 'mol-player-card--winner' : '',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <PlayerToken
        shortLabel={player.shortLabel}
        color={player.color}
        playerName={player.name}
        isActive={isActive}
        size="md"
      />
      <div className="mol-player-card__info">
        <div className="mol-player-card__name-row">
          <span className="mol-player-card__name">{player.name}</span>
          {player.type === 'cpu' && <Badge label="CPU" tone="neutral" />}
          {isWinner && <Badge label="Winner" tone="gold" />}
          {!isWinner && isActive && <Badge label="Turn" tone="accent" />}
        </div>
        <div className="mol-player-card__progress">
          <div className="mol-player-card__bar">
            <div
              className="mol-player-card__bar-fill"
              style={{
                width: `${player.position}%`,
                backgroundColor: player.color,
              }}
            />
          </div>
          <span className="mol-player-card__pos">Sq {player.position}/100</span>
        </div>
      </div>
    </div>
  )
}
