import type { ReactNode } from 'react'

export interface GameLayoutProps {
  title: string
  subtitle: string
  headerActions?: ReactNode
  board: ReactNode
  boardFooter?: ReactNode
  controls: ReactNode
  scoreboard: ReactNode
  history?: ReactNode
  modal?: ReactNode
}

export function GameLayout({
  title,
  subtitle,
  headerActions,
  board,
  boardFooter,
  controls,
  scoreboard,
  history,
  modal,
}: GameLayoutProps) {
  return (
    <div className="tpl-game-layout">
      <header className="tpl-game-layout__header">
        <div className="tpl-game-layout__brand">
          <h1 className="tpl-game-layout__title">{title}</h1>
          <p className="tpl-game-layout__subtitle">{subtitle}</p>
        </div>
        <div className="tpl-game-layout__toolbar">
          <div className="tpl-game-layout__legend" aria-label="Board legend">
            <span className="tpl-legend-item">
              <span className="tpl-legend-swatch tpl-legend-swatch--ladder" />
              Ladder
            </span>
            <span className="tpl-legend-item">
              <span className="tpl-legend-swatch tpl-legend-swatch--snake" />
              Snake
            </span>
          </div>
          {headerActions && (
            <div className="tpl-game-layout__actions">{headerActions}</div>
          )}
        </div>
      </header>

      <main className="tpl-game-layout__main">
        <div className="tpl-game-layout__board-col">
          {board}
          {boardFooter}
        </div>
        <aside className="tpl-game-layout__side-col">
          {controls}
          {scoreboard}
          {history}
        </aside>
      </main>

      {modal}
    </div>
  )
}
