import { run } from './runtime.js'

// Use the interpreter's binding metadata, never labels or answer keywords.
function nodes(tree) {
  const result = []
  function visit(node) {
    if (!node?.tag) return
    result.push(node)
    node.children.forEach(visit)
  }
  visit(tree)
  return result
}

function choices(node) {
  const change = node.actions?.onChange
  if (
    node.tag !== 'tabs' ||
    !change?.direct ||
    change.source !== change.variable ||
    !Array.isArray(node.props.options)
  )
    return
  return node.props.options.map((label, i) =>
    typeof node.props.value === 'string' ? label : i,
  )
}

function prune(tree) {
  const all = nodes(tree)
  const selectors = all.filter(choices)
  if (!selectors.length) return
  const duplicates = new Set(
    all.filter((node) => {
      const action = node.actions?.onClick
      return (
        node.tag === 'button' &&
        action?.literal !== undefined &&
        selectors.some(
          (s) =>
            s.actions.onChange.variable === action.variable &&
            choices(s).includes(action.literal),
        )
      )
    }),
  )
  function keep(node) {
    if (!node?.tag) return true
    if (duplicates.has(node)) return false
    node.children = node.children.filter(keep)
    return !['row', 'grid', 'box'].includes(node.tag) || node.children.length
  }
  keep(tree)
  return selectors.length === 1 ? selectors[0] : null
}

// Only flatten a pure single-choice display. No probing handlers or running JS.
// Different field layouts, charts and other inputs retain the live selector.
function fields(tree, selector) {
  const result = []
  for (const node of nodes(tree)) {
    if (
      ['row', 'box', 'grid'].includes(node.tag) &&
      node.children.some((c) => !c?.tag)
    )
      return
    if (
      node === selector ||
      ['row', 'box', 'grid', 'divider'].includes(node.tag)
    )
      continue
    if (
      !['metric', 'text', 'badge', 'muted', 'title'].includes(node.tag) ||
      node.children.some((x) => x?.tag)
    )
      return
    const label =
      node.props.label ||
      {
        metric: '数值',
        text: '说明',
        badge: '特点',
        muted: '备注',
        title: '名称',
      }[node.tag]
    const value =
      String(node.props.value ?? node.children.join('')) +
      (node.props.unit ?? '')
    result.push({ tag: node.tag, label, value })
  }
  if (result.length && result.length <= 6) return result
}

function comparison(program, edits, tree, selector) {
  const options = choices(selector)
  const original = fields(tree, selector)
  if (
    !original ||
    options.length < 2 ||
    options.length > 6 ||
    !options.includes(selector.props.value)
  )
    return
  const rows = []
  for (const option of options) {
    const sample = run(
      program,
      { ...edits, [selector.actions.onChange.variable]: option },
      () => {},
    )
    const tabs = prune(sample)
    if (
      !tabs ||
      tabs.props.value !== option ||
      JSON.stringify(tabs.props.options) !==
        JSON.stringify(selector.props.options)
    )
      return
    const row = fields(sample, tabs)
    if (
      row?.length !== original.length ||
      row.some(
        (cell, i) =>
          cell.tag !== original[i].tag || cell.label !== original[i].label,
      )
    )
      return
    rows.push(row)
  }
  const shared = [],
    columns = []
  original.forEach((cell, i) => {
    if (
      ['title', 'muted', 'text'].includes(cell.tag) &&
      rows.every((row) => row[i].value === cell.value)
    ) {
      shared.push({ tag: cell.tag, props: {}, children: [cell.value] })
    } else columns.push(i)
  })
  if (!columns.length || columns.length > 4) return
  const table = {
    tag: 'table',
    props: {
      headers: [
        selector.props.label || '选项',
        ...columns.map((i) => original[i].label),
      ],
    },
    children: rows.map((row, i) => ({
      tag: 'row',
      props: {
        cells: [selector.props.options[i], ...columns.map((j) => row[j].value)],
      },
      children: [],
    })),
  }
  return {
    tag: 'box',
    readOnly: true,
    props: {},
    children: [
      ...shared.filter((x) => x.tag === 'title'),
      table,
      ...shared.filter((x) => x.tag !== 'title'),
    ],
  }
}
export function layout(program, edits, change, streaming) {
  const tree = run(program, edits, change)
  const selector = prune(tree)
  if (
    selector &&
    !streaming &&
    tree.tag === 'box' &&
    program.bindings.filter((b) => b.id.type === 'ArrayPattern').length === 1
  ) {
    try {
      return comparison(program, edits, tree, selector) ?? tree
    } catch {
      /* An unselected branch may be invalid. Keep the working view. */
    }
  }
  return tree
}
