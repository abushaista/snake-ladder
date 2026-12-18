import { JUMP_LINKS, SVG_VIEWBOX_SIZE } from '../../../constants/boardConfig'
import type { JumpLink } from '../../../types/game'
import { getSquareCoords } from '../../../utils/serpentineBoard'

export interface BoardOverlaySvgProps {
  activeJumpId: string | null
}

function renderLadder(link: JumpLink, isActive: boolean) {
  const start = getSquareCoords(link.from)
  const end = getSquareCoords(link.to)
  const dx = end.xCenter - start.xCenter
  const dy = end.yCenter - start.yCenter
  const length = Math.hypot(dx, dy) || 1
  const nx = -dy / length
  const ny = dx / length
  const halfWidth = 14

  const rail1Start = {
    x: start.xCenter + nx * halfWidth,
    y: start.yCenter + ny * halfWidth,
  }
  const rail1End = {
    x: end.xCenter + nx * halfWidth,
    y: end.yCenter + ny * halfWidth,
  }
  const rail2Start = {
    x: start.xCenter - nx * halfWidth,
    y: start.yCenter - ny * halfWidth,
  }
  const rail2End = {
    x: end.xCenter - nx * halfWidth,
    y: end.yCenter - ny * halfWidth,
  }

  const rungCount = Math.max(3, Math.floor(length / 34))
  const rungs = Array.from({ length: rungCount }, (_, idx) => {
    const t = (idx + 1) / (rungCount + 1)
    const cx = start.xCenter + dx * t
    const cy = start.yCenter + dy * t
    return {
      x1: cx + nx * halfWidth,
      y1: cy + ny * halfWidth,
      x2: cx - nx * halfWidth,
      y2: cy - ny * halfWidth,
    }
  })

  return (
    <g
      key={link.id}
      className={`org-overlay__ladder ${isActive ? 'is-active' : ''}`}
      opacity={isActive ? 1 : 0.88}
    >
      {/* Subtle shadow */}
      <line
        x1={rail1Start.x + 2}
        y1={rail1Start.y + 4}
        x2={rail1End.x + 2}
        y2={rail1End.y + 4}
        stroke="rgba(15, 23, 42, 0.22)"
        strokeWidth="7"
        strokeLinecap="round"
      />
      <line
        x1={rail2Start.x + 2}
        y1={rail2Start.y + 4}
        x2={rail2End.x + 2}
        y2={rail2End.y + 4}
        stroke="rgba(15, 23, 42, 0.22)"
        strokeWidth="7"
        strokeLinecap="round"
      />

      {/* Rungs */}
      {rungs.map((rung, idx) => (
        <line
          key={idx}
          x1={rung.x1}
          y1={rung.y1}
          x2={rung.x2}
          y2={rung.y2}
          stroke={link.accentColor}
          strokeWidth="6"
          strokeLinecap="round"
        />
      ))}

      {/* Side rails */}
      <line
        x1={rail1Start.x}
        y1={rail1Start.y}
        x2={rail1End.x}
        y2={rail1End.y}
        stroke={link.color}
        strokeWidth="7"
        strokeLinecap="round"
      />
      <line
        x1={rail2Start.x}
        y1={rail2Start.y}
        x2={rail2End.x}
        y2={rail2End.y}
        stroke={link.color}
        strokeWidth="7"
        strokeLinecap="round"
      />
    </g>
  )
}

function renderSnake(link: JumpLink, isActive: boolean) {
  const head = getSquareCoords(link.from)
  const tail = getSquareCoords(link.to)
  const dx = tail.xCenter - head.xCenter
  const dy = tail.yCenter - head.yCenter
  const length = Math.hypot(dx, dy) || 1
  const nx = -dy / length
  const ny = dx / length

  const waveAmp = Math.min(44, Math.max(24, length * 0.14))
  const midX = (head.xCenter + tail.xCenter) / 2
  const midY = (head.yCenter + tail.yCenter) / 2

  const cp1x = head.xCenter + dx * 0.25 + nx * waveAmp
  const cp1y = head.yCenter + dy * 0.25 + ny * waveAmp

  // Smooth S-curve: Q to midpoint, then T reflects control point to tail
  const pathData = `M ${head.xCenter} ${head.yCenter} Q ${cp1x} ${cp1y} ${midX} ${midY} T ${tail.xCenter} ${tail.yCenter}`

  // Eye perpendicular offsets near the snake head
  const eyeOffset = 5.5
  const forwardX = dx / length
  const forwardY = dy / length
  const eye1x = head.xCenter + nx * eyeOffset - forwardX * 2
  const eye1y = head.yCenter + ny * eyeOffset - forwardY * 2
  const eye2x = head.xCenter - nx * eyeOffset - forwardX * 2
  const eye2y = head.yCenter - ny * eyeOffset - forwardY * 2

  // Forked tongue pointing slightly opposite body direction
  const tongueBaseX = head.xCenter - forwardX * 12
  const tongueBaseY = head.yCenter - forwardY * 12
  const tongueTipX = head.xCenter - forwardX * 22
  const tongueTipY = head.yCenter - forwardY * 22

  return (
    <g
      key={link.id}
      className={`org-overlay__snake ${isActive ? 'is-active' : ''}`}
      opacity={isActive ? 1 : 0.9}
    >
      {/* Body drop shadow */}
      <path
        d={pathData}
        fill="none"
        stroke="rgba(15, 23, 42, 0.22)"
        strokeWidth="18"
        strokeLinecap="round"
        transform="translate(2, 4)"
      />

      {/* Outer body */}
      <path
        d={pathData}
        fill="none"
        stroke={link.color}
        strokeWidth="15"
        strokeLinecap="round"
      />

      {/* Patterned inner stripe */}
      <path
        d={pathData}
        fill="none"
        stroke={link.accentColor}
        strokeWidth="6"
        strokeDasharray="10 14"
        strokeLinecap="round"
      />

      {/* Forked tongue */}
      <path
        d={`M ${tongueBaseX} ${tongueBaseY} L ${tongueTipX + nx * 4} ${tongueTipY + ny * 4} M ${tongueBaseX} ${tongueBaseY} L ${tongueTipX - nx * 4} ${tongueTipY - ny * 4}`}
        stroke="#ef4444"
        strokeWidth="2.4"
        strokeLinecap="round"
      />

      {/* Snake head */}
      <circle
        cx={head.xCenter}
        cy={head.yCenter}
        r="13"
        fill={link.color}
        stroke="#ffffff"
        strokeWidth="2"
      />
      <circle cx={eye1x} cy={eye1y} r="3" fill="#ffffff" />
      <circle cx={eye2x} cy={eye2y} r="3" fill="#ffffff" />
      <circle cx={eye1x} cy={eye1y} r="1.4" fill="#0f172a" />
      <circle cx={eye2x} cy={eye2y} r="1.4" fill="#0f172a" />

      {/* Tail tip */}
      <circle cx={tail.xCenter} cy={tail.yCenter} r="5.5" fill={link.color} />
    </g>
  )
}

export function BoardOverlaySvg({ activeJumpId }: BoardOverlaySvgProps) {
  const ladders = JUMP_LINKS.filter((link) => link.kind === 'ladder')
  const snakes = JUMP_LINKS.filter((link) => link.kind === 'snake')

  return (
    <svg
      className="org-board-overlay"
      viewBox={`0 0 ${SVG_VIEWBOX_SIZE} ${SVG_VIEWBOX_SIZE}`}
      aria-hidden="true"
    >
      {ladders.map((link) => renderLadder(link, link.id === activeJumpId))}
      {snakes.map((link) => renderSnake(link, link.id === activeJumpId))}
    </svg>
  )
}
