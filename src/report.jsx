import React from 'react'

const numeric = /^[~≈约<>≤≥+\-−$¥€£\s]*\d[\d.,\s:～~–+%/−\-]*[^\d\s]{0,5}$/u
export function renderTable(tree, key) {
  const { headers, caption } = tree.props
  const rows = tree.children.filter(Boolean).map((row) => {
    const cells = row.props?.cells
    if (
      row.tag !== 'row' ||
      !Array.isArray(cells) ||
      cells.length !== headers.length
    )
      throw Error('Invalid row')
    return cells
  })
  if (
    !Array.isArray(headers) ||
    !headers.length ||
    headers.length > 12 ||
    rows.length > 100
  )
    throw Error('Invalid table')
  const classes = headers.map((_, j) =>
    rows.length && rows.every((c) => numeric.test(String(c[j])))
      ? 'iu-num'
      : undefined,
  )
  return (
    <div
      key={key}
      className="iu-scroll"
      tabIndex={0}
      role="region"
      aria-label={caption || headers.join(' · ')}
    >
      <table className="iu-table">
        {caption && <caption>{caption}</caption>}
        <thead>
          <tr>
            {headers.map((name, j) => (
              <th key={j} className={classes[j]} scope="col">
                {name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((cells, i) => (
            <tr key={i}>
              {cells.map((cell, j) => (
                <td key={j} className={classes[j]}>
                  {String(cell)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function layers(children, paint, depth = 0) {
  if (depth > 3) throw Error('Flow too deep')
  return children.filter(Boolean).map((node, i) => {
    const { label, items, color, detail } = node.props
    const style = color ? { '--iu-tone': paint(color) } : undefined
    if (node.tag === 'group' && node.props.parallel === true) {
      const branches = node.children.filter(Boolean)
      if (
        !branches.length ||
        branches.length > 8 ||
        branches.some(
          (b) => b.tag !== 'stage' || b.props.items || !b.props.label,
        )
      )
        throw Error('Invalid parallel group')
      return (
        <div key={i} className="iu-group" style={style}>
          {label && <div className="iu-group-label">{label}</div>}
          <div className="iu-stage">
            {branches.map((b, j) => (
              <div key={j} className="iu-branch">
                <div>
                  {b.props.label}
                  {b.props.detail && <small>{b.props.detail}</small>}
                </div>
              </div>
            ))}
          </div>
        </div>
      )
    }
    if (node.tag === 'group')
      return (
        <div key={i} className="iu-group" style={style}>
          {label && <div className="iu-group-label">{label}</div>}
          <div className="iu-layers">
            {layers(node.children, paint, depth + 1)}
          </div>
        </div>
      )
    if (node.tag !== 'stage' || node.children.some((c) => c?.tag))
      throw Error('Invalid layer')
    const values = items ?? [label ?? node.children.join('')]
    if (!Array.isArray(values) || !values.length || values.length > 8)
      throw Error('Invalid stage')
    if (label && items && values.length > 1)
      return (
        <div key={i} className="iu-group" style={style}>
          <div className="iu-group-label">{label}</div>
          <div className="iu-layers">
            {layers([{ ...node, props: { items } }], paint, depth + 1)}
          </div>
        </div>
      )
    return (
      <div key={i} className="iu-stage" style={style}>
        {values.map((item, j) => (
          <div className="iu-branch" key={j}>
            <div>
              {items && label ? String(label) + ' · ' : ''}
              {String(item)}
              {detail && values.length === 1 && <small>{detail}</small>}
            </div>
          </div>
        ))}
      </div>
    )
  })
}

export function renderFlow(tree, paint, key) {
  return (
    <figure key={key} className="iu-flow">
      <div className="iu-layers">{layers(tree.children, paint)}</div>
      {tree.props.caption && <figcaption>{tree.props.caption}</figcaption>}
    </figure>
  )
}
