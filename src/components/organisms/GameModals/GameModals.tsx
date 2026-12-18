import type { GameConfig, Player } from '../../../types/game'
import { Button } from '../../atoms/Button/Button'
import { PlayerToken } from '../../atoms/PlayerToken/PlayerToken'
import { GameSettingsForm } from '../../molecules/GameSettingsForm/GameSettingsForm'

export interface WinnerModalProps {
  winner: Player
  totalMoves: number
  onPlayAgain: () => void
  onOpenSetup: () => void
}

export function WinnerModal({
  winner,
  totalMoves,
  onPlayAgain,
  onOpenSetup,
}: WinnerModalProps) {
  return (
    <div className="org-modal-backdrop" role="dialog" aria-modal="true" aria-label="Game Over">
      <div className="org-modal org-winner-modal">
        <div className="org-winner-modal__token">
          <PlayerToken
            shortLabel={winner.shortLabel}
            color={winner.color}
            playerName={winner.name}
            isActive
            size="lg"
          />
        </div>
        <h2 className="org-modal__title">{winner.name} Wins!</h2>
        <p className="org-modal__subtitle">
          Reached Square 100 on the top-left corner after {totalMoves} logged turns.
        </p>
        <div className="org-winner-modal__actions">
          <Button variant="primary" size="lg" onClick={onPlayAgain}>
            Play Again
          </Button>
          <Button variant="secondary" size="md" onClick={onOpenSetup}>
            Change Settings
          </Button>
        </div>
      </div>
    </div>
  )
}

export interface SetupModalProps {
  config: GameConfig
  onStart: (config: GameConfig) => void
  onClose: () => void
}

export function SetupModal({ config, onStart, onClose }: SetupModalProps) {
  return (
    <div className="org-modal-backdrop" role="dialog" aria-modal="true" aria-label="Match Setup">
      <div className="org-modal">
        <h2 className="org-modal__title">Match Setup</h2>
        <p className="org-modal__subtitle">
          Configure players and finish rules for a fresh 10×10 serpentine match.
        </p>
        <GameSettingsForm
          initialConfig={config}
          onStart={onStart}
          onCancel={onClose}
        />
      </div>
    </div>
  )
}
