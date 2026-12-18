import type { TurnLogEntry } from '../../../types/game'

export interface MoveLogProps {
  turnLogs: readonly TurnLogEntry[]
}

export function MoveLog({ turnLogs }: MoveLogProps) {
  return (
    <section className="org-move-log" aria-label="Move history">
      <div className="org-move-log__header">
        <h2 className="org-panel-title">Move Log</h2>
        <span className="org-move-log__count">{turnLogs.length}</span>
      </div>
      {turnLogs.length === 0 ? (
        <p className="org-move-log__empty">
          No moves yet. Enter 1–6 and click Move, or click Roll Random Dice!
        </p>
      ) : (
        <ul className="org-move-log__list">
          {turnLogs.map((entry) => (
            <li key={entry.id} className="org-move-log__item">
              <span
                className="org-move-log__dot"
                style={{ backgroundColor: entry.playerColor }}
              />
              <span>{entry.message}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
