import { useCallback, useEffect, useRef, useState } from 'react'
import {
  DEFAULT_GAME_CONFIG,
  JUMP_BY_START,
  PLAYER_PRESETS,
  TOTAL_SQUARES,
} from '../constants/boardConfig'
import type {
  GameConfig,
  GamePhase,
  Player,
  TurnLogEntry,
} from '../types/game'
import { computeMovePath } from '../utils/serpentineBoard'

function createPlayers(config: GameConfig): Player[] {
  return Array.from({ length: config.playerCount }, (_, index) => {
    const preset = PLAYER_PRESETS[index]
    const isCpu = config.playerCount > 1 && config.includeCpu && index > 0
    return {
      id: preset.id,
      name: isCpu ? `CPU ${index}` : preset.defaultName,
      shortLabel: isCpu ? `C${index}` : preset.shortLabel,
      color: preset.color,
      type: isCpu ? 'cpu' : 'human',
      position: 1,
    }
  })
}

export function useSnakeLadderGame(initialConfig: GameConfig = DEFAULT_GAME_CONFIG) {
  const [config, setConfig] = useState<GameConfig>(initialConfig)
  const [players, setPlayers] = useState<Player[]>(() => createPlayers(initialConfig))
  const [currentPlayerIndex, setCurrentPlayerIndex] = useState(0)
  const [phase, setPhase] = useState<GamePhase>('idle')
  const [diceValue, setDiceValue] = useState(1)
  const [statusMessage, setStatusMessage] = useState(
    'Player 1 starts on Square 1. Enter a number (1–6) and click Move!',
  )
  const [activeJumpId, setActiveJumpId] = useState<string | null>(null)
  const [winner, setWinner] = useState<Player | null>(null)
  const [turnLogs, setTurnLogs] = useState<TurnLogEntry[]>([])
  const [isSetupOpen, setIsSetupOpen] = useState(false)

  const timersRef = useRef<number[]>([])
  const turnSeqRef = useRef(0)

  const clearScheduledTimers = useCallback(() => {
    for (const id of timersRef.current) {
      window.clearTimeout(id)
    }
    timersRef.current = []
  }, [])

  const schedule = useCallback((fn: () => void, delayMs: number) => {
    const id = window.setTimeout(fn, delayMs)
    timersRef.current.push(id)
    return id
  }, [])

  useEffect(() => {
    return () => {
      clearScheduledTimers()
    }
  }, [clearScheduledTimers])

  const startNewGame = useCallback(
    (nextConfig: GameConfig = config) => {
      clearScheduledTimers()
      turnSeqRef.current += 1
      const normalizedConfig: GameConfig =
        nextConfig.playerCount <= 1
          ? { ...nextConfig, playerCount: 1, includeCpu: false }
          : nextConfig
      const freshPlayers = createPlayers(normalizedConfig)
      setConfig(normalizedConfig)
      setPlayers(freshPlayers)
      setCurrentPlayerIndex(0)
      setPhase('idle')
      setDiceValue(1)
      setActiveJumpId(null)
      setWinner(null)
      setTurnLogs([])
      setIsSetupOpen(false)
      setStatusMessage(
        `${freshPlayers[0].name} starts on Square 1. Enter a number (1–6) and click Move!`,
      )
    },
    [clearScheduledTimers, config],
  )

  const moveCurrentPlayer = useCallback(
    (steps: number, options?: { simulateRoll?: boolean }) => {
      if (phase !== 'idle' || winner) {
        return
      }
      if (!Number.isInteger(steps) || steps < 1 || steps > 6) {
        return
      }

      const activeSeq = turnSeqRef.current
      const playerIndex = currentPlayerIndex
      const player = players[playerIndex]

      const executeMove = () => {
        if (turnSeqRef.current !== activeSeq) return
        setDiceValue(steps)

        const { path, finalBeforeJump, bounced } = computeMovePath(
          player.position,
          steps,
          config.winRule,
        )

        const finishTurn = (
          finalSquare: number,
          jumpKind?: 'ladder' | 'snake',
          jumpTo?: number,
        ) => {
          if (turnSeqRef.current !== activeSeq) return

          let message = `${player.name} moved ${steps}: ${player.position} → ${finalBeforeJump}.`
          if (path.length === 0) {
            message = `${player.name} entered ${steps} and needs exact ${TOTAL_SQUARES - player.position} to win.`
          } else if (bounced && !jumpKind) {
            message = `${player.name} moved ${steps}, bounced off 100 to ${finalBeforeJump}.`
          } else if (jumpKind === 'ladder' && jumpTo !== undefined) {
            message = `${player.name} moved ${steps} to ${finalBeforeJump} and climbed a ladder to ${jumpTo}!`
          } else if (jumpKind === 'snake' && jumpTo !== undefined) {
            message = `${player.name} moved ${steps} to ${finalBeforeJump} and slid down a snake to ${jumpTo}.`
          }

          const logEntry: TurnLogEntry = {
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            playerName: player.name,
            playerColor: player.color,
            roll: steps,
            from: player.position,
            to: finalBeforeJump,
            jumpKind,
            jumpTo,
            message,
          }

          setTurnLogs((prev) => [logEntry, ...prev].slice(0, 30))
          setActiveJumpId(null)

          if (finalSquare === TOTAL_SQUARES) {
            const winningPlayer: Player = { ...player, position: TOTAL_SQUARES }
            setWinner(winningPlayer)
            setPhase('finished')
            setStatusMessage(
              `${player.name} reached Square 100 and won the game!`,
            )
            return
          }

          if (players.length === 1) {
            setPhase('idle')
            setStatusMessage(message)
            return
          }

          const getsBonusTurn =
            steps === 6 && config.bonusTurnOnSix && path.length > 0

          if (getsBonusTurn) {
            setPhase('idle')
            setStatusMessage(
              `${message} Bonus turn for ${player.name}!`,
            )
            return
          }

          const nextIndex = (playerIndex + 1) % players.length
          const nextPlayer = players[nextIndex]
          setCurrentPlayerIndex(nextIndex)
          setPhase('idle')
          setStatusMessage(`${message} ${nextPlayer.name}'s turn.`)
        }

        if (path.length === 0) {
          finishTurn(player.position)
          return
        }

        setPhase('moving')
        setStatusMessage(`${player.name} is moving ${steps} square${steps > 1 ? 's' : ''}...`)

        const stepMs = 135
        path.forEach((stepSquare, stepIdx) => {
          schedule(() => {
            if (turnSeqRef.current !== activeSeq) return
            setPlayers((prev) =>
              prev.map((p, idx) =>
                idx === playerIndex ? { ...p, position: stepSquare } : p,
              ),
            )
          }, stepIdx * stepMs)
        })

        const arrivalDelay = path.length * stepMs + 80
        schedule(() => {
          if (turnSeqRef.current !== activeSeq) return
          const jump = JUMP_BY_START.get(finalBeforeJump)

          if (!jump) {
            finishTurn(finalBeforeJump)
            return
          }

          setPhase('jumping')
          setActiveJumpId(jump.id)
          setStatusMessage(
            jump.kind === 'ladder'
              ? `${player.name} landed on ${jump.from}! Climbing ladder to ${jump.to}...`
              : `${player.name} landed on ${jump.from}! Sliding down snake to ${jump.to}...`,
          )

          schedule(() => {
            if (turnSeqRef.current !== activeSeq) return
            setPlayers((prev) =>
              prev.map((p, idx) =>
                idx === playerIndex ? { ...p, position: jump.to } : p,
              ),
            )
            finishTurn(jump.to, jump.kind, jump.to)
          }, 440)
        }, arrivalDelay)
      }

      if (options?.simulateRoll) {
        setPhase('rolling')
        setStatusMessage(`${player.name} is choosing a move...`)
        schedule(executeMove, 340)
      } else {
        executeMove()
      }
    },
    [
      config.bonusTurnOnSix,
      config.winRule,
      currentPlayerIndex,
      phase,
      players,
      schedule,
      winner,
    ],
  )

  const rollRandomMove = useCallback(() => {
    const randomSteps = Math.floor(Math.random() * 6) + 1
    moveCurrentPlayer(randomSteps, { simulateRoll: true })
  }, [moveCurrentPlayer])

  const currentPlayer = players[currentPlayerIndex]

  // Trigger CPU turn automatically when idle on a CPU player
  useEffect(() => {
    if (
      phase === 'idle' &&
      !winner &&
      !isSetupOpen &&
      currentPlayer?.type === 'cpu'
    ) {
      const id = window.setTimeout(() => {
        rollRandomMove()
      }, 580)
      return () => window.clearTimeout(id)
    }
    return undefined
  }, [currentPlayer, isSetupOpen, phase, rollRandomMove, winner])

  return {
    config,
    players,
    currentPlayer,
    currentPlayerIndex,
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
  }
}
