// Interpret a small expression language. Never hand model code to a JS engine.
const math = new Set(
  'abs min max round ceil floor trunc sqrt cbrt sin cos tan asin acos atan atan2 pow exp log log10 hypot sign'.split(
    ' ',
  ),
)
const binary = {
  '+': (a, b) => a + b,
  '-': (a, b) => a - b,
  '*': (a, b) => a * b,
  '/': (a, b) => a / b,
  '%': (a, b) => a % b,
  '**': (a, b) => a ** b,
  '<': (a, b) => a < b,
  '>': (a, b) => a > b,
  '<=': (a, b) => a <= b,
  '>=': (a, b) => a >= b,
  '===': (a, b) => a === b,
  '!==': (a, b) => a !== b,
  '==': (a, b) => a === b,
  '!=': (a, b) => a !== b,
}
function check(ok) {
  if (!ok) throw Error('Invalid expression or limit reached')
}
export function scalar(v) {
  return (
    typeof v === 'boolean' ||
    (typeof v === 'string' && v.length <= 4096) ||
    Number.isFinite(v)
  )
}
function atom(v) {
  check(scalar(v) || v === null)
  return v
}
function identifier(n) {
  check(n?.type === 'Identifier')
  return n.name
}

export function run(program, state, commit) {
  const vars = new Map(),
    setters = new Map()
  let checklists = 0,
    photos = 0,
    remaining = 12000,
    elements = 0,
    chars = 0
  function evaluate(n, env = vars, depth = 0) {
    check(n && depth < 56 && --remaining >= 0)
    const read = (node) => evaluate(node, env, depth + 1)
    const value = (node) => atom(read(node))
    switch (n.type) {
      case 'Literal':
        return atom(n.value)
      case 'Identifier':
        check(env.has(n.name))
        return env.get(n.name)
      case 'ArrayExpression':
        check(n.elements.length <= 256)
        return n.elements.map(value)
      case 'TemplateLiteral': {
        let s = n.quasis[0].value.cooked
        n.expressions.forEach((e, i) => {
          s = atom(s + value(e) + n.quasis[i + 1].value.cooked)
        })
        return atom(s)
      }
      case 'UnaryExpression': {
        const v = value(n.argument)
        if (n.operator === '!') return !v
        if (n.operator === '-') return atom(-v)
        if (n.operator === '+') return atom(+v)
        break
      }
      case 'BinaryExpression':
        check(Object.hasOwn(binary, n.operator))
        return atom(binary[n.operator](value(n.left), value(n.right)))
      case 'LogicalExpression': {
        const a = value(n.left)
        if (n.operator === '&&') return a && read(n.right)
        if (n.operator === '||') return a || read(n.right)
        return a ?? read(n.right)
      }
      case 'ConditionalExpression':
        return read(value(n.test) ? n.consequent : n.alternate)
      case 'MemberExpression': {
        if (n.object.name === 'Math' && ['PI', 'E'].includes(n.property.name))
          return Math[n.property.name]
        const list = read(n.object)
        check(Array.isArray(list) || typeof list === 'string')
        if (!n.computed && n.property.name === 'length') return list.length
        const i = value(n.property)
        check(Number.isInteger(i) && i >= 0 && i < list.length)
        return atom(list[i])
      }
      case 'CallExpression': {
        const c = n.callee
        if (c.type === 'Identifier' && n.arguments.length === 1) {
          const v = value(n.arguments[0])
          if (c.name === 'Number') return atom(Number(v))
          if (c.name === 'String') return atom(String(v))
          if (c.name === 'Boolean') return Boolean(v)
        }
        check(c.type === 'MemberExpression' && !c.computed)
        const method = identifier(c.property)
        if (c.object.name === 'Math' && math.has(method)) {
          const args = []
          for (const arg of n.arguments) {
            if (arg.type === 'SpreadElement') {
              const list = read(arg.argument)
              check(Array.isArray(list) && list.every(Number.isFinite))
              args.push(...list)
            } else args.push(value(arg))
            check(args.length <= 256)
          }
          return atom(Math[method](...args))
        }
        const obj = read(c.object)
        if (method === 'toFixed' && Number.isFinite(obj)) {
          const digits = n.arguments.length ? value(n.arguments[0]) : 0
          check(Number.isInteger(digits) && digits >= 0 && digits <= 10)
          return obj.toFixed(digits)
        }
        if (method === 'toLocaleString' && Number.isFinite(obj))
          return obj.toLocaleString()
        if (method === 'padStart' && typeof obj === 'string') {
          const length = value(n.arguments[0])
          check(Number.isInteger(length) && length <= 64)
          return atom(
            obj.padStart(
              length,
              n.arguments.length === 2 ? value(n.arguments[1]) : ' ',
            ),
          )
        }
        if (
          method === 'filter' &&
          Array.isArray(obj) &&
          n.arguments.length === 1 &&
          n.arguments[0].type === 'Identifier' &&
          n.arguments[0].name === 'Boolean'
        )
          return obj.filter(Boolean)
        if (method === 'map' && Array.isArray(obj)) {
          const cb = n.arguments[0]
          check(cb?.type === 'ArrowFunctionExpression' && cb.params.length <= 2)
          return obj.map((x, i) => {
            const nested = new Map(env)
            cb.params.forEach((param, j) =>
              nested.set(identifier(param), j ? i : atom(x)),
            )
            return evaluate(cb.body, nested, depth + 1)
          })
        }
        break
      }
      case 'JSXElement': {
        check(++elements <= 360)
        const tag = n.openingElement.name.name
        check(typeof tag === 'string')
        const props = Object.create(null)
        const actions = Object.create(null)
        for (const a of n.openingElement.attributes) {
          check(a.type === 'JSXAttribute' && a.name.type === 'JSXIdentifier')
          const key = a.name.name
          const arg = a.value?.expression ?? a.value
          if (key === 'onChange' || key === 'onClick') {
            const direct = arg.type === 'Identifier'
            const body = direct ? null : arg.body
            check(
              direct ||
                (arg.type === 'ArrowFunctionExpression' &&
                  arg.params.length <= 1 &&
                  body.type === 'CallExpression' &&
                  body.arguments.length === 1),
            )
            const variable = setters.get(identifier(direct ? arg : body.callee))
            check(variable)
            const next = body?.arguments[0]
            const identity =
              next?.type === 'Identifier' && next.name === arg.params[0]?.name
            actions[key] = {
              variable,
              direct: direct || identity,
              literal: next?.type === 'Literal' ? next.value : undefined,
              source: n.openingElement.attributes.find(
                (attr) => attr.name?.name === 'value',
              )?.value?.expression?.name,
            }
            props[key] = (input) => {
              try {
                remaining = 2000
                const scope = new Map(env)
                if (!direct && arg.params.length)
                  scope.set(identifier(arg.params[0]), atom(input))
                const next = direct ? input : evaluate(body.arguments[0], scope)
                check(scalar(next))
                commit(variable, next)
              } catch {
                commit(null, null)
              }
            }
          } else {
            const v = arg === null ? true : read(arg)
            check(
              scalar(v) || v === null || (Array.isArray(v) && v.every(scalar)),
            )
            props[key] = v
          }
        }
        const children = []
        for (const child of n.children) {
          if (child.type === 'JSXText') {
            const s = child.value.replace(/\s*\n\s*/g, ' ').trim()
            if (s) children.push(s)
          } else if (child.expression?.type !== 'JSXEmptyExpression') {
            const result = read(child.expression ?? child)
            if (Array.isArray(result)) children.push(...result)
            else children.push(result)
          }
        }
        for (const part of children) {
          check(!Array.isArray(part))
          if (typeof part === 'string') check((chars += part.length) < 50000)
        }
        const node = { tag, props, children, actions }
        if (tag === 'checklist') {
          check(++checklists <= 4)
          node.position = n.start
          node.checked = (field) => state[field] === true
          node.toggle = commit
        }
        if (tag === 'photos') {
          // Keep network topics independent of interactive state.
          if (
            ++photos > 1 ||
            (n !== program.root && !program.root.children.includes(n))
          )
            return null
          const topics = n.openingElement.attributes.filter(
            (x) => x.name.name === 'topics',
          )
          const raw = topics[0]?.value?.expression ?? topics[0]?.value
          if (
            topics.length !== 1 ||
            !(
              raw?.type === 'Literal' ||
              (raw?.type === 'ArrayExpression' &&
                raw.elements.every((x) => x?.type === 'Literal'))
            )
          )
            return null
        }
        return node
      }
    }
    throw Error('Unsupported syntax')
  }
  for (const { id, init } of program.bindings) {
    if (id.type === 'ArrayPattern') {
      check(
        id.elements.length === 2 &&
          init?.type === 'CallExpression' &&
          identifier(init.callee) === 'useState',
      )
      const [name, setter] = id.elements.map(identifier)
      const initial = evaluate(init.arguments[0])
      check(scalar(initial) && !setters.has(setter) && !vars.has(name))
      const current = Object.hasOwn(state, name) ? state[name] : initial
      vars.set(name, scalar(current) ? current : initial)
      setters.set(setter, name)
    } else {
      const v = evaluate(init)
      check(scalar(v) || (Array.isArray(v) && v.every(scalar)))
      vars.set(identifier(id), v)
    }
  }
  return evaluate(program.root)
}
