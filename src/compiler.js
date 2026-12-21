import { Parser } from 'acorn'
import jsx from 'acorn-jsx'

class Syntax extends Parser.extend(jsx()) {
  readRegexp() {
    throw Error('Regular expressions are disabled')
  }
}
const options = { ecmaVersion: 2022 }

// Only expose complete tag boundaries. Incomplete attributes must never fire.
function prefix(source) {
  const stack = []
  let start = false,
    closing = false,
    name,
    last,
    end = 0
  try {
    for (const t of Syntax.tokenizer(source, options)) {
      const type = t.type.label
      if (type === 'jsxTagStart') {
        start = true
        closing = false
        name = null
      } else if (start && type === '/' && !name) closing = true
      else if (start && type === 'jsxName' && !name) name = t.value
      else if (start && type === 'jsxTagEnd') {
        if (closing) {
          if (stack.at(-1) !== name) break
          stack.pop()
        } else if (last !== '/') stack.push(name)
        if (stack.length > 48) throw Error('Too deep')
        end = t.end
        start = false
      }
      last = type
    }
  } catch {
    /* The last token may be incomplete. */
  }
  if (!end || stack.length > 48) return ''
  return (
    source.slice(0, end) +
    stack
      .reverse()
      .map((tag) => '</' + (tag ?? '') + '>')
      .join('')
  )
}

export function compile(code, streaming = false) {
  if (code.length > 24000) throw Error('Answer too large')
  // Insert the optional semicolon before a line-leading root JSX tag.
  const raw = code.trim()
  const start = raw.search(/^\s*</m)
  const source =
    start > 0 ? raw.slice(0, start).trimEnd() + ';\n' + raw.slice(start) : raw
  let program
  try {
    program = Syntax.parse(source, options)
  } catch (err) {
    if (!streaming) throw err
    const part = prefix(source)
    if (!part) return null
    program = Syntax.parse(part, options)
  }
  const nodes = program.body.filter((n) => n.type !== 'EmptyStatement')
  const root = nodes.pop()
  if (root?.expression?.type !== 'JSXElement') {
    if (streaming) return null
    throw Error('Expected JSX')
  }
  if (nodes.some((n) => n.type !== 'VariableDeclaration' || n.kind !== 'const'))
    throw Error('Only const')
  return {
    bindings: nodes.flatMap((n) => n.declarations),
    root: root.expression,
  }
}
