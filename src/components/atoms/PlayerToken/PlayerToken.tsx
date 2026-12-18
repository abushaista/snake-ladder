export interface PlayerTokenProps {
  shortLabel: string
  color: string
  playerName: string
  isActive?: boolean
  size?: 'sm' | 'md' | 'lg'
}

export function PlayerToken({
  shortLabel,
  color,
  playerName,
  isActive = false,
  size = 'md',
}: PlayerTokenProps) {
  return (
    <span
      className={[
        'atom-token',
        `atom-token--${size}`,
        isActive ? 'atom-token--active' : '',
      ]
        .filter(Boolean)
        .join(' ')}
      style={{ backgroundColor: color }}
      title={playerName}
      aria-label={playerName}
    >
      {shortLabel}
    </span>
  )
}
