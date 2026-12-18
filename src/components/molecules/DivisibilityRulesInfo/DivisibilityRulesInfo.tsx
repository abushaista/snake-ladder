import { POSITION_DIVISOR_RULES } from '../../../utils/formatPosition'

export interface DivisibilityRulesInfoProps {
  position: number
}

export function DivisibilityRulesInfo({ position }: DivisibilityRulesInfoProps) {
  return (
    <div
      className="mol-rules-info"
      aria-label="Position divisibility rules"
      data-testid="divisibility-rules"
    >
      <div className="mol-rules-info__header">
        <span className="mol-rules-info__title">Divisibility Rules</span>
        <span className="mol-rules-info__note">
          Multiples combine in order (e.g. 15 → foobar, 9 → foohuzz)
        </span>
      </div>
      <div className="mol-rules-info__grid">
        {POSITION_DIVISOR_RULES.map(([divisor, label]) => {
          const isMatched = position % divisor === 0
          return (
            <div
              key={divisor}
              className={`mol-rule-chip ${isMatched ? 'mol-rule-chip--active' : ''}`}
              data-divisor={divisor}
              data-active={isMatched ? 'true' : 'false'}
            >
              <span className="mol-rule-chip__divisor">÷{divisor}</span>
              <span className="mol-rule-chip__arrow" aria-hidden="true">
                →
              </span>
              <span className="mol-rule-chip__word">{label}</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
