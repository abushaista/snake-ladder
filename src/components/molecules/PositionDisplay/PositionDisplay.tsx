import { formatPawnPosition } from '../../../utils/formatPosition'

export interface PositionDisplayProps {
  playerName: string
  playerColor: string
  position: number
}

export function PositionDisplay({
  playerName,
  playerColor,
  position,
}: PositionDisplayProps) {
  const formatted = formatPawnPosition(position)

  return (
    <div
      className="mol-position-display"
      aria-live="polite"
      data-testid="position-display"
    >
      <div className="mol-position-display__label">
        <span
          className="mol-position-display__dot"
          style={{ backgroundColor: playerColor }}
        />
        <span>{playerName} Position:</span>
      </div>
      <span className="mol-position-display__value">{formatted}</span>
    </div>
  )
}
