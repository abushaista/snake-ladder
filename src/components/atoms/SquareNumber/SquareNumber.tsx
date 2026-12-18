export interface SquareNumberProps {
  value: number
  isStart?: boolean
  isFinish?: boolean
}

export function SquareNumber({
  value,
  isStart = false,
  isFinish = false,
}: SquareNumberProps) {
  return (
    <span
      className={[
        'atom-square-number',
        isStart ? 'atom-square-number--start' : '',
        isFinish ? 'atom-square-number--finish' : '',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {value}
      {isStart && <span className="atom-square-tag">START</span>}
      {isFinish && <span className="atom-square-tag">WIN</span>}
    </span>
  )
}
