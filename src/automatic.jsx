import React from 'react'
import { recognize } from './automatic.js'
import css from './panel.css'

export function AutoTail({ turn }) {
  const blocks = turn?.end && turn.data.get('turn-tail')?.closing?.blocks
  const model = React.useMemo(() => {
    if (!Array.isArray(blocks)) return null
    return recognize(
      blocks
        .filter((b) => b.kind === 'text')
        .map((b) => b.text)
        .join(''),
    )
  }, [blocks])
  return model ? <Summary key={turn.turn} {...model} /> : null
}
function Summary({ kind, rows }) {
  const [dismissed, dismiss] = React.useState(false)
  const [selected, select] = React.useState(0)
  const [done, set] = React.useState(() => rows.map((r) => !!r.done))
  if (dismissed) return null
  const tasks = kind === 'tasks'
  const count = done.filter(Boolean).length
  const zh = rows.some((r) => /\p{Script=Han}/u.test(r.label))
  const label = tasks
    ? zh
      ? '待办清单'
      : 'Checklist'
    : zh
      ? '快速对照'
      : 'Quick comparison'
  return (
    <section className="iu-panel" aria-label={label}>
      <style>{css}</style>
      <div className="iu-box">
        <div className="iu-title">
          {label}
          {tasks ? ' · ' + count + ' / ' + rows.length : ''}
        </div>
        {tasks ? (
          <>
            <div className="iu-progress">
              <div style={{ width: (100 * count) / rows.length + '%' }} />
            </div>
            {rows.map((r, i) => (
              <label className="iu-check" key={i}>
                <input
                  type="checkbox"
                  checked={done[i]}
                  onChange={() =>
                    set((values) => values.map((v, j) => (i === j ? !v : v)))
                  }
                />
                <span>{r.label}</span>
              </label>
            ))}
          </>
        ) : (
          <>
            <div className="iu-tabs">
              {rows.map((r, i) => (
                <button
                  type="button"
                  key={i}
                  onClick={() => select(i)}
                  aria-pressed={selected === i}
                >
                  {r.label}
                </button>
              ))}
            </div>
            <div aria-live="polite" className="iu-box">
              {rows[selected].details.map(([title, value], i) => (
                <div key={i}>
                  {title && <div className="iu-muted">{title}</div>}
                  {value}
                </div>
              ))}
            </div>
          </>
        )}
      </div>
      <button
        className="iu-reset"
        type="button"
        aria-label={zh ? '关闭对照卡' : 'Dismiss card'}
        onClick={() => dismiss(true)}
      >
        ×
      </button>
    </section>
  )
}
