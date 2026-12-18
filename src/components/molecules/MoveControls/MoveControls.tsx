import { useState } from 'react'
import { Button } from '../../atoms/Button/Button'
import { DiceFace } from '../../atoms/DiceFace/DiceFace'
import { TextInput } from '../../atoms/TextInput/TextInput'

export interface MoveControlsProps {
  diceValue: number
  isAnimating: boolean
  canMove: boolean
  isCpuTurn: boolean
  activePlayerName: string
  activePlayerColor: string
  onMove: (steps: number) => void
  onRandomRoll: () => void
}

export function MoveControls({
  diceValue,
  isAnimating,
  canMove,
  isCpuTurn,
  activePlayerName,
  activePlayerColor,
  onMove,
  onRandomRoll,
}: MoveControlsProps) {
  const [inputValue, setInputValue] = useState('')
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const trimmed = inputValue.trim()
  const previewValue = /^[1-6]$/.test(trimmed) ? Number(trimmed) : diceValue

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!canMove) return

    if (!/^[1-6]$/.test(trimmed)) {
      setErrorMessage('Enter a whole number between 1 and 6.')
      return
    }

    const steps = Number(trimmed)
    setErrorMessage(null)
    setInputValue('')
    onMove(steps)
  }

  return (
    <div className="mol-move-controls">
      <DiceFace value={previewValue} isRolling={isAnimating} />
      <form className="mol-move-controls__form" onSubmit={handleSubmit} noValidate>
        <div className="mol-move-controls__turn">
          <span
            className="mol-move-controls__dot"
            style={{ backgroundColor: activePlayerColor }}
          />
          <span>
            {isCpuTurn ? `${activePlayerName} (CPU)` : `${activePlayerName}'s Turn`}
          </span>
        </div>

        <div className="mol-move-controls__input-row">
          <TextInput
            type="text"
            inputMode="numeric"
            maxLength={2}
            value={inputValue}
            disabled={!canMove}
            hasError={errorMessage !== null}
            placeholder="1–6"
            aria-label="Enter steps between 1 and 6"
            onChange={(e) => {
              setInputValue(e.target.value)
              if (errorMessage) {
                setErrorMessage(null)
              }
            }}
          />
          <Button
            type="submit"
            variant="primary"
            size="md"
            disabled={!canMove}
          >
            {isCpuTurn ? 'CPU...' : 'Move'}
          </Button>
        </div>

        <Button
          type="button"
          variant="secondary"
          size="md"
          disabled={!canMove}
          onClick={() => {
            setErrorMessage(null)
            setInputValue('')
            onRandomRoll()
          }}
        >
          {isAnimating ? 'Rolling...' : 'Roll Random Dice'}
        </Button>

        {errorMessage ? (
          <span className="mol-move-controls__error" role="alert">
            {errorMessage}
          </span>
        ) : (
          <span className="mol-move-controls__hint">
            {isCpuTurn
              ? 'Waiting for CPU move...'
              : 'Enter 1–6 and click Move, or roll random dice'}
          </span>
        )}
      </form>
    </div>
  )
}
