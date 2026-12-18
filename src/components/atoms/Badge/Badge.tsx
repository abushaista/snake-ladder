export type BadgeTone = 'neutral' | 'ladder' | 'snake' | 'accent' | 'gold'

export interface BadgeProps {
  label: string
  tone?: BadgeTone
  className?: string
}

export function Badge({ label, tone = 'neutral', className = '' }: BadgeProps) {
  return (
    <span className={`atom-badge atom-badge--${tone} ${className}`.trim()}>
      {label}
    </span>
  )
}
