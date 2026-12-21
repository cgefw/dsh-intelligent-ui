import { Photos } from './photos.jsx'
import { checklist } from './checklist.jsx'
import { renderTable, renderFlow } from './report.jsx'
import React from 'react'
import { Chart, Diff } from './chart.jsx'
const palette = {
  blue: '#3883eb',
  green: '#18a876',
  amber: '#dc8d24',
  purple: '#9461dc',
  red: '#df5854',
  teal: '#139fa8',
}
function paint(value) {
  if (Object.hasOwn(palette, value)) return palette[value]
  if (
    /^(?:#[\da-f]{3,8}|none|currentColor|white|black|transparent)$/i.test(value)
  )
    return value
}
const clamp = (n, a, b, f) =>
  Number.isFinite(+n) ? Math.min(b, Math.max(a, +n)) : f
const graphics = new Set(
  'g circle ellipse rect line path polyline polygon text tspan'.split(' '),
)
const attributes = new Set(
  'x y x1 y1 x2 y2 cx cy r rx ry width height d points opacity fillOpacity strokeOpacity strokeWidth strokeLinecap strokeLinejoin strokeDasharray fontSize fontWeight textAnchor transform dominantBaseline alignmentBaseline dx dy fillRule strokeDashoffset'.split(
    ' ',
  ),
)
function graphic(tag, p, children, key) {
  if (tag === 'arrow') {
    const { x1, y1, x2, y2 } = p
    if (![x1, y1, x2, y2].every((v) => Number.isFinite(+v)))
      throw Error('Arrow coordinates')
    const length = Math.hypot(x2 - x1, y2 - y1)
    const angle = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI
    const size = Math.min(length / 2, clamp(p.head, 3, 18, 7))
    const color = paint(p.stroke) || paint(p.color) || 'currentColor'
    return (
      <g
        key={key}
        transform={
          'translate(' +
          Number(x1) +
          ' ' +
          Number(y1) +
          ') rotate(' +
          angle +
          ')'
        }
      >
        <line
          x2={length - size * 0.7}
          stroke={color}
          strokeWidth={clamp(p.strokeWidth, 0.25, 15, 1.7)}
        />
        <path
          d={
            'M' + length + ' 0 l-' + size + ' ' + size / 2 + ' v-' + size + ' Z'
          }
          fill={color}
        />
      </g>
    )
  }
  if (!graphics.has(tag)) throw Error('Unknown shape')
  const attrs = { key, fill: paint(p.fill), stroke: paint(p.stroke) }
  for (const [attr, v] of Object.entries(p)) {
    const k = attr.replace(/-([a-z])/g, (_, c) => c.toUpperCase())
    if (
      attributes.has(k) &&
      typeof v !== 'object' &&
      /^[\w\s.,%()+-]+$/.test(v) &&
      !String(v).toLowerCase().includes('url')
    )
      attrs[k] = v
  }
  return React.createElement(tag, attrs, children)
}
export function view(tree, key = 0, inSvg = false) {
  if (!tree || typeof tree !== 'object') return tree
  const { tag, props: p } = tree
  // Validate incomplete reports inside Live's render attempt, before React
  // commits a partial tree. A missing branch can arrive in the next chunk.
  if (!inSvg && tag === 'photos')
    return <Photos key={key} topics={p.topics} labels={p.labels} />
  if (!inSvg && tag === 'checklist') return checklist(tree, key)
  if (!inSvg && tag === 'table') return renderTable(tree, key)
  if (!inSvg && tag === 'flow') return renderFlow(tree, paint, key)
  const child = tree.children.map((c, i) => view(c, i, inSvg || tag === 'svg'))
  if (inSvg) return graphic(tag, p, child, key)
  const { label, unit, value, onChange, checked } = p
  const min = clamp(p.min, -1e12, 1e12, 0),
    max = Math.max(
      min,
      clamp(p.max, -1e12, 1e12, tag === 'number' ? 1e12 : 100),
    )
  const step = clamp(p.step, 1e-8, 1e12, 1)
  const update = (v) => onChange?.(clamp(+Number(v).toFixed(8), min, max, min))
  const tone = paint(p.color)
  const style = tone ? { '--iu-accent': tone } : undefined
  const info = <span className="iu-muted">{label}</span>
  switch (tag) {
    case 'box':
    case 'row':
    case 'grid':
      return (
        <div
          key={key}
          className={'iu-' + tag}
          style={{
            ...style,
            '--iu-columns': Math.round(clamp(p.columns, 1, 4, 2)),
          }}
        >
          {child}
        </div>
      )
    case 'title':
    case 'text':
    case 'muted':
    case 'badge':
      return (
        <div
          key={key}
          className={'iu-' + tag}
          style={{ ...style, color: tone }}
        >
          {child}
        </div>
      )
    case 'divider':
      return <div key={key} className="iu-rule" />
    case 'metric':
      return (
        <div key={key} className="iu-metric">
          {info}
          <div style={{ color: tone }}>
            {value ?? child}
            <small>{unit}</small>
          </div>
        </div>
      )
    case 'slider':
      return (
        <label key={key} style={style} className="iu-control">
          <span className="iu-line">
            {label}
            <b>
              {value} {unit}
            </b>
          </span>
          <input
            aria-label={label}
            type="range"
            min={min}
            max={max}
            step={step}
            value={value ?? min}
            onChange={(e) => update(e.target.valueAsNumber)}
            style={{
              '--iu-fill':
                clamp((100 * (value - min)) / (max - min), 0, 100, 0) + '%',
            }}
          />
        </label>
      )
    case 'number':
      return (
        <label key={key} className="iu-line">
          {label}
          <input
            type="number"
            min={min}
            max={max}
            step={step}
            value={value ?? 0}
            onChange={(e) => update(e.target.valueAsNumber)}
          />
          {unit}
        </label>
      )
    case 'checkbox':
      return (
        <label key={key} className="iu-check">
          <input
            type="checkbox"
            checked={!!(checked ?? value)}
            onChange={(e) => onChange?.(e.target.checked)}
          />
          <span>{label ?? child}</span>
        </label>
      )
    case 'stepper':
      return (
        <div key={key} className="iu-line">
          <span>{label}</span>
          <div className="iu-step">
            <button
              type="button"
              disabled={value <= min}
              aria-label={'减少 ' + label}
              onClick={() => update(+value - step)}
            >
              −
            </button>
            <b>
              {value} {unit}
            </b>
            <button
              type="button"
              disabled={value >= max}
              aria-label={'增加 ' + label}
              onClick={() => update(+value + step)}
            >
              +
            </button>
          </div>
        </div>
      )
    case 'tabs':
      if (!Array.isArray(p.options) || p.options.length > 16)
        throw Error('Invalid tabs')
      return (
        <div key={key} className="iu-tabs">
          {p.options.map((v, i) => (
            <button
              type="button"
              key={i}
              aria-pressed={i === value || v === value}
              onClick={() => onChange?.(typeof value === 'string' ? v : i)}
            >
              {v}
            </button>
          ))}
        </div>
      )
    case 'button':
      return (
        <button
          type="button"
          key={key}
          style={style}
          className="iu-btn"
          disabled={!!p.disabled}
          onClick={() => p.onClick?.()}
        >
          {p.label ?? child}
        </button>
      )
    case 'progress':
      return (
        <div key={key} style={style}>
          {label && info}
          <div className="iu-progress">
            <div
              style={{ width: clamp((value * 100) / max, 0, 100, 0) + '%' }}
            />
          </div>
        </div>
      )
    case 'chart':
      return (
        <div key={key} style={style}>
          <Chart
            data={p.data}
            labels={p.labels}
            type={p.type}
            selected={p.selected}
            unit={unit}
            label={label}
            onChange={onChange}
          />
        </div>
      )
    case 'diff':
      return <Diff key={key} before={p.before} after={p.after} />
    case 'svg':
      return (
        <svg
          key={key}
          className="iu-svg"
          viewBox={/^[-.\d ,]+$/.test(p.viewBox) ? p.viewBox : '0 0 320 160'}
          role="img"
          aria-label={label || '图解'}
          fill="currentColor"
        >
          {child}
        </svg>
      )
    default:
      throw Error('Unknown component')
  }
}
