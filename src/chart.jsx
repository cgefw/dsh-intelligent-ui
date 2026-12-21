import React from 'react'

export function Chart({
  data,
  labels = [],
  selected,
  onChange,
  unit = '',
  type = 'line',
  label,
}) {
  const [local, select] = React.useState(null)
  const [hover, preview] = React.useState(null)
  const id = React.useId().replace(/[^a-z0-9]/gi, '')
  if (
    !Array.isArray(data) ||
    !data.every(Number.isFinite) ||
    !data.length ||
    data.length > 120
  )
    throw Error('Chart data')
  const bar = type === 'bar',
    n = data.length
  const low = Math.min(...data, bar ? 0 : Infinity),
    high = Math.max(...data, bar ? 0 : -Infinity)
  const x = (i) =>
    bar ? (100 * (i + 0.5)) / n : n === 1 ? 50 : 2 + (96 * i) / (n - 1)
  const y = (v) => (high === low ? 50 : 88 - (76 * (v - low)) / (high - low))
  const active = Math.min(
    n - 1,
    Math.max(0, Math.trunc(hover ?? selected ?? local ?? n - 1) || 0),
  )
  const points = data.map((v, i) => [x(i) * 6, y(v) * 2])
  const path = 'M' + points.join(' L')
  const stride = Math.ceil(n / 8)
  const title = (i) => String(labels[i] ?? i + 1)
  const change = (i) => {
    select(i)
    onChange?.(i)
  }
  return (
    <div className="iu-chart">
      <div className="iu-line">
        <span className="iu-muted">
          {label} {title(active)}
        </span>
        <strong>
          {data[active].toLocaleString()} {unit}
        </strong>
      </div>
      <div className="iu-plot" onPointerLeave={() => preview(null)}>
        <svg
          aria-hidden="true"
          viewBox="0 0 600 200"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
              <stop stopColor="currentColor" stopOpacity=".19" />
              <stop offset="1" stopColor="currentColor" stopOpacity=".01" />
            </linearGradient>
          </defs>
          {[24, 62, 100, 138, 176].map((y) => (
            <path
              key={y}
              d={'M0 ' + y + 'h600'}
              stroke="var(--iu-border)"
              strokeDasharray="4 4"
            />
          ))}
          {bar ? (
            points.map(([x, v], i) => (
              <rect
                key={i}
                x={x - 194 / n}
                y={Math.min(v, y(0) * 2)}
                width={388 / n}
                height={Math.max(1, Math.abs(v - y(0) * 2))}
                rx={Math.min(6, 80 / n)}
                fill="currentColor"
                opacity={i === active ? 1 : 0.36}
              />
            ))
          ) : (
            <>
              <path
                d={path + ' V200 H' + points[0][0] + ' Z'}
                fill={'url(#' + id + ')'}
              />
              <path
                d={path}
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
              />
              <path
                d={'M' + points[active] + ' V200'}
                stroke="currentColor"
                strokeDasharray="3 3"
                opacity=".5"
              />
            </>
          )}
        </svg>
        {data.map((v, i) => (
          <button
            type="button"
            key={i}
            aria-label={title(i) + ' · ' + v + unit}
            aria-pressed={active === i}
            style={{ left: x(i) + '%', width: Math.min(100, 96 / n) + '%' }}
            onPointerEnter={() => preview(i)}
            onFocus={() => preview(i)}
            onBlur={() => preview(null)}
            onKeyDown={(e) => {
              if (['ArrowLeft', 'ArrowRight'].includes(e.key)) {
                e.preventDefault()
                ;(e.key === 'ArrowLeft'
                  ? e.currentTarget.previousElementSibling
                  : e.currentTarget.nextElementSibling
                )?.focus?.()
              }
            }}
            onClick={() => change(i)}
          >
            {!bar && (n < 28 || i === active) && (
              <i style={{ top: y(v) + '%' }} />
            )}
            {(i === n - 1 || (i % stride === 0 && i <= n - stride - 1)) && (
              <span
                style={{
                  transform:
                    !bar && i === 0
                      ? 'translateX(-15%)'
                      : !bar && i === n - 1
                        ? 'translateX(-85%)'
                        : 'translateX(-50%)',
                }}
              >
                {title(i)}
              </span>
            )}
          </button>
        ))}
      </div>
    </div>
  )
}

export function Diff({ before, after }) {
  const [mode, set] = React.useState(0)
  const split = (s) => String(s).match(/[a-zA-Z0-9]+|\s+|./gu) ?? []
  const a = split(before),
    b = split(after)
  if (a.length * b.length > 260000) throw Error('Diff too large')
  const dp = Array.from(
    { length: a.length + 1 },
    () => new Uint16Array(b.length + 1),
  )
  for (let i = a.length - 1; i >= 0; i--)
    for (let j = b.length - 1; j >= 0; j--)
      dp[i][j] =
        a[i] === b[j]
          ? 1 + dp[i + 1][j + 1]
          : Math.max(dp[i + 1][j], dp[i][j + 1])
  const parts = []
  let i = 0,
    j = 0
  while (i < a.length || j < b.length) {
    if (a[i] === b[j]) {
      parts.push(a[i++])
      j++
    } else if (i < a.length && (j === b.length || dp[i + 1][j] >= dp[i][j + 1]))
      parts.push(<del key={parts.length}>{a[i++]}</del>)
    else parts.push(<ins key={parts.length}>{b[j++]}</ins>)
  }
  return (
    <div className="iu-box">
      <div className="iu-tabs">
        {['对比', '原文', '修改后'].map((v, i) => (
          <button
            type="button"
            key={i}
            aria-pressed={mode === i}
            onClick={() => set(i)}
          >
            {v}
          </button>
        ))}
      </div>
      <div style={{ whiteSpace: 'pre-wrap' }}>
        {[parts, before, after][mode]}
      </div>
    </div>
  )
}
