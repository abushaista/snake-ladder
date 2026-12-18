export interface DiceFaceProps {
  value: number
  isRolling?: boolean
}

const PIP_POSITIONS: Readonly<Record<number, readonly [number, number][]>> = {
  1: [[50, 50]],
  2: [
    [28, 28],
    [72, 72],
  ],
  3: [
    [28, 28],
    [50, 50],
    [72, 72],
  ],
  4: [
    [28, 28],
    [72, 28],
    [28, 72],
    [72, 72],
  ],
  5: [
    [28, 28],
    [72, 28],
    [50, 50],
    [28, 72],
    [72, 72],
  ],
  6: [
    [28, 24],
    [72, 24],
    [28, 50],
    [72, 50],
    [28, 76],
    [72, 76],
  ],
}

export function DiceFace({ value, isRolling = false }: DiceFaceProps) {
  const pips = PIP_POSITIONS[value] ?? PIP_POSITIONS[1]

  return (
    <div
      className={`atom-dice ${isRolling ? 'atom-dice--rolling' : ''}`}
      aria-label={`Dice showing ${value}`}
    >
      <svg viewBox="0 0 100 100" className="atom-dice__svg" role="img" aria-hidden="true">
        <rect
          x="4"
          y="4"
          width="92"
          height="92"
          rx="18"
          className="atom-dice__body"
        />
        {pips.map(([cx, cy], idx) => (
          <circle key={idx} cx={cx} cy={cy} r="9" className="atom-dice__pip" />
        ))}
      </svg>
    </div>
  )
}
