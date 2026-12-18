import type { GamePhase, Player } from '../../../types/game'
import { MoveControls } from '../../molecules/MoveControls/MoveControls'

export interface ControlPanelProps {
  currentPlayer: Player
  phase: GamePhase
  diceValue: number
  statusMessage: string
  onMove: (steps: number) => void
  onRandomRoll: () => void
}

export function ControlPanel({
  currentPlayer,
  phase,
  diceValue,
  statusMessage,
  onMove,
  onRandomRoll,
}: ControlPanelProps) {
  const isCpuTurn = currentPlayer.type === 'cpu'
  const canMove = phase === 'idle' && !isCpuTurn

  return (
    <section className="org-control-panel" aria-label="Game controls">
      <h2 className="org-panel-title">Controls</h2>
      <MoveControls
        diceValue={diceValue}
        isAnimating={phase === 'rolling'}
        canMove={canMove}
        isCpuTurn={isCpuTurn}
        activePlayerName={currentPlayer.name}
        activePlayerColor={currentPlayer.color}
        onMove={onMove}
        onRandomRoll={onRandomRoll}
      />

      <div className="org-control-panel__status" role="status" aria-live="polite">
        {statusMessage}
      </div>
    </section>
  )
}
