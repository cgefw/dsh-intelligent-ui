import React from 'react'

export function checklist(tree, key) {
  const groups = tree.props.items
    ? [{ tag: 'group', props: { items: tree.props.items } }]
    : tree.children.filter(Boolean)
  let total = 0,
    done = 0
  const sections = groups.map(({ tag, props }, i) => {
    if (tag !== 'group' || !Array.isArray(props.items))
      throw Error('Invalid checklist')
    const items = props.items.map((label, j) => {
      if (++total > 100) throw Error('Checklist too long')
      const field = ':check:' + tree.position + ':' + i + ':' + j
      const checked = tree.checked(field)
      if (checked) done++
      return (
        <label key={j} className="iu-check">
          <input
            type="checkbox"
            checked={checked}
            onChange={(e) => tree.toggle(field, e.target.checked)}
          />
          <span>{String(label)}</span>
        </label>
      )
    })
    return (
      <div key={i} className="iu-section">
        {props.label && <strong>{props.label}</strong>}
        {items}
      </div>
    )
  })
  return (
    <div key={key} className="iu-list">
      <div className="iu-line">
        <div className="iu-title">{tree.props.title || '清单'}</div>
        <span aria-live="polite">
          {done} / {total}
        </span>
      </div>
      <div className="iu-progress">
        <div style={{ width: (total ? (100 * done) / total : 0) + '%' }} />
      </div>
      <div className="iu-sections">{sections}</div>
    </div>
  )
}
