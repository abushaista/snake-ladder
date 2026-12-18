import { useState } from 'react'
import type { GameConfig, WinRule } from '../../../types/game'
import { Button } from '../../atoms/Button/Button'

export interface GameSettingsFormProps {
  initialConfig: GameConfig
  onStart: (config: GameConfig) => void
  onCancel?: () => void
}

export function GameSettingsForm({
  initialConfig,
  onStart,
  onCancel,
}: GameSettingsFormProps) {
  const [draft, setDraft] = useState<GameConfig>(initialConfig)

  return (
    <form
      className="mol-settings-form"
      onSubmit={(e) => {
        e.preventDefault()
        onStart(draft)
      }}
    >
      <div className="mol-settings-form__field">
        <span className="mol-settings-form__label">Players</span>
        <div className="mol-settings-form__choices">
          {[1, 2, 3, 4].map((count) => (
            <button
              key={count}
              type="button"
              className={`mol-choice-chip ${draft.playerCount === count ? 'is-selected' : ''}`}
              onClick={() =>
                setDraft((prev) => ({
                  ...prev,
                  playerCount: count,
                  includeCpu: count === 1 ? false : prev.includeCpu,
                }))
              }
            >
              {count === 1 ? '1 Player' : `${count} Players`}
            </button>
          ))}
        </div>
      </div>

      {draft.playerCount > 1 && (
        <div className="mol-settings-form__field">
          <span className="mol-settings-form__label">Mode</span>
          <div className="mol-settings-form__choices">
            <button
              type="button"
              className={`mol-choice-chip ${draft.includeCpu ? 'is-selected' : ''}`}
              onClick={() => setDraft((prev) => ({ ...prev, includeCpu: true }))}
            >
              Solo vs CPU
            </button>
            <button
              type="button"
              className={`mol-choice-chip ${!draft.includeCpu ? 'is-selected' : ''}`}
              onClick={() => setDraft((prev) => ({ ...prev, includeCpu: false }))}
            >
              Local Pass & Play
            </button>
          </div>
        </div>
      )}

      <div className="mol-settings-form__field">
        <span className="mol-settings-form__label">Finish Rule at 100</span>
        <div className="mol-settings-form__choices">
          {(
            [
              { value: 'bounce-back', label: 'Bounce Back' },
              { value: 'exact-stay', label: 'Exact Roll Only' },
            ] as const
          ).map((option: { value: WinRule; label: string }) => (
            <button
              key={option.value}
              type="button"
              className={`mol-choice-chip ${draft.winRule === option.value ? 'is-selected' : ''}`}
              onClick={() => setDraft((prev) => ({ ...prev, winRule: option.value }))}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      <label className="mol-settings-form__checkbox">
        <input
          type="checkbox"
          checked={draft.bonusTurnOnSix}
          onChange={(e) =>
            setDraft((prev) => ({ ...prev, bonusTurnOnSix: e.target.checked }))
          }
        />
        <span>Grant bonus roll when rolling a 6</span>
      </label>

      <div className="mol-settings-form__footer">
        {onCancel && (
          <Button variant="ghost" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button type="submit" variant="primary">
          Start New Match
        </Button>
      </div>
    </form>
  )
}
