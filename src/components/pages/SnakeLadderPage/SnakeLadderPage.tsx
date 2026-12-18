import { useSnakeLadderGame } from '../../../hooks/useSnakeLadderGame'
import { Button } from '../../atoms/Button/Button'
import { DivisibilityRulesInfo } from '../../molecules/DivisibilityRulesInfo/DivisibilityRulesInfo'
import { PositionDisplay } from '../../molecules/PositionDisplay/PositionDisplay'
import { ControlPanel } from '../../organisms/ControlPanel/ControlPanel'
import { GameBoard } from '../../organisms/GameBoard/GameBoard'
import { SetupModal, WinnerModal } from '../../organisms/GameModals/GameModals'
import { MoveLog } from '../../organisms/MoveLog/MoveLog'
import { Scoreboard } from '../../organisms/Scoreboard/Scoreboard'
import { GameLayout } from '../../templates/GameLayout/GameLayout'

export function SnakeLadderPage() {
  const {
    config,
    players,
    currentPlayer,
    phase,
    diceValue,
    statusMessage,
    activeJumpId,
    winner,
    turnLogs,
    isSetupOpen,
    setIsSetupOpen,
    moveCurrentPlayer,
    rollRandomMove,
    startNewGame,
  } = useSnakeLadderGame()

  const activeModal = isSetupOpen ? (
    <SetupModal
      config={config}
      onStart={(nextConfig) => startNewGame(nextConfig)}
      onClose={() => setIsSetupOpen(false)}
    />
  ) : winner ? (
    <WinnerModal
      winner={winner}
      totalMoves={turnLogs.length}
      onPlayAgain={() => startNewGame(config)}
      onOpenSetup={() => setIsSetupOpen(true)}
    />
  ) : null

  return (
    <GameLayout
      title="Snake & Ladder"
      subtitle="10×10 Serpentine Board • Square 1 Bottom-Left → Square 100 Top-Left"
      headerActions={
        <>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setIsSetupOpen(true)}
          >
            Match Setup
          </Button>
          <Button
            variant="secondary"
            size="sm"
            className="atom-btn--reset"
            aria-label="Reset game"
            onClick={() => startNewGame(config)}
          >
            Reset
          </Button>
        </>
      }
      board={
        <GameBoard
          players={players}
          activePlayerId={currentPlayer.id}
          activeJumpId={activeJumpId}
        />
      }
      boardFooter={
        <section className="org-board-footer" aria-label="Position and rules">
          <PositionDisplay
            playerName={currentPlayer.name}
            playerColor={currentPlayer.color}
            position={currentPlayer.position}
          />
          <DivisibilityRulesInfo position={currentPlayer.position} />
        </section>
      }
      controls={
        <ControlPanel
          currentPlayer={currentPlayer}
          phase={phase}
          diceValue={diceValue}
          statusMessage={statusMessage}
          onMove={(steps) => moveCurrentPlayer(steps)}
          onRandomRoll={rollRandomMove}
        />
      }
      scoreboard={
        <Scoreboard
          players={players}
          activePlayerId={currentPlayer.id}
          winnerId={winner?.id}
        />
      }
      history={<MoveLog turnLogs={turnLogs} />}
      modal={activeModal}
    />
  )
}
