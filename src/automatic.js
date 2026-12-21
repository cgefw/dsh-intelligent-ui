// Read only the final visible prose. Never turn Markdown into executable source.
const advice =
  /推荐|优先|首选|专武|武器|毕业|备选|替代|下位|平替|对比|预算|性价比|优缺点|优势|劣势|适合|适用|方案|选择|建议|首推|\b(?:best|pick|alternative|option|choice|recommended|budget|pros|cons|vs)\b/i
const tidy = (s) =>
  s
    .replace(/\[([^\]\n]{1,120})\]\([^()\n]*\)/g, '$1')
    .replace(/\*\*|__|`/g, '')
    .trim()
function table(lines) {
  const cells = (line) =>
    line
      .replace(/^\||\|$/g, '')
      .split('|')
      .map(tidy)
  for (let i = 1; i < lines.length - 2; i++) {
    if (!lines[i].includes('|') || !/^[\s|:-]+$/.test(lines[i])) continue
    const columns = cells(lines[i - 1])
    const rule = cells(lines[i])
    if (
      columns.length < 2 ||
      columns.length > 6 ||
      rule.length !== columns.length ||
      !rule.every((r) => /^:?-{2,}:?$/.test(r))
    )
      continue
    const rows = []
    for (let j = i + 1; j < lines.length && lines[j].includes('|'); j++) {
      const row = cells(lines[j])
      if (
        row.length !== columns.length ||
        !row[0] ||
        row[0].length > 32 ||
        row.some((s) => s.length > 300)
      )
        return null
      rows.push({
        label: row[0],
        details: row.slice(1).map((s, k) => [columns[k + 1], s]),
      })
      if (rows.length > 8) return null
    }
    if (
      rows.length > 1 &&
      new Set(rows.map((r) => r.label)).size === rows.length
    )
      return { kind: 'compare', rows }
  }
  return null
}
export function recognize(text) {
  if (!text || text.length > 16000 || /^\s*(?:```|~~~)/m.test(text)) return null
  const lines = text.split('\n').map((s) => s.trim())
  const tasks = [],
    rows = []
  for (const line of lines) {
    const task = line.match(/^[-*+]\s+\[([ xX])\]\s+(.{1,160})$/)
    if (task) {
      tasks.push({ label: tidy(task[2]), done: task[1] !== ' ' })
      continue
    }
    const item = line.match(/^(?:[-*+•]|\d{1,2}[.)、])\s+(.{1,440})$/)
    if (!item) continue
    const pair = tidy(item[1]).match(/^([^：:]{1,24})[：:]\s*(.{1,400})$/)
    if (pair) rows.push({ label: pair[1].trim(), details: [['', pair[2]]] })
  }
  if (tasks.length >= 2 && tasks.length <= 16)
    return { kind: 'tasks', rows: tasks }
  if (!advice.test(text)) return null
  if (
    rows.length >= 2 &&
    rows.length <= 8 &&
    new Set(rows.map((r) => r.label)).size === rows.length
  )
    return { kind: 'compare', rows }
  return table(lines)
}
