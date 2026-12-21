import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { compile } from '../src/compiler.js'
import { run } from '../src/runtime.js'
import { apply } from '../index.js'
const example = (name) => readFileSync('examples/' + name, 'utf8')
const evaluate = (code, state = {}) => run(compile(code), state, () => {})

test('The prompt contains a working example', () => {
  let section
  apply({ systemPrompt: { section: (value) => (section = value) } })
  const ui = evaluate(section.text.split('```')[3].slice(3))
  assert.equal(ui.children[0].children[0].props.cells[1], '17.50')
})
for (const name of readdirSync('examples')) {
  test('renders ' + name, () =>
    assert.equal(evaluate(example(name)).tag, 'box'),
  )
}
test('A slider can change a value before the next tag arrives', () => {
  const code = example('recipe.iui')
  const state = {}
  const early = run(
    compile(code.slice(0, code.indexOf('<grid') + 5), true),
    state,
    (k, v) => (state[k] = v),
  )
  early.children[1].props.onChange(8)
  assert.deepEqual(
    evaluate(code, state).children[2].children.map((v) => v.props.value),
    [600, 360, 16],
  )
})
test('expressions, list rendering and a button update', () => {
  let count
  const result = run(
    compile(
      'const [n,s]=useState(2)\n<box>{[1,2].map((x,i)=><text>{x*n+i}</text>)}<button onClick={()=>s(n+1)}>+</button></box>',
    ),
    {},
    (_, v) => (count = v),
  )
  assert.equal(result.children[1].children[0], 5)
  result.children[2].props.onClick()
  assert.equal(count, 3)
})
for (const source of [
  'window',
  'globalThis',
  'document.cookie',
  'fetch("x")',
  '(1).constructor',
  '[0]["map"]',
  'Math.random()',
  'eval("1")',
  '/test/',
  '1/0',
  '2n',
  'new Date()',
  '({})',
  '"x".repeat(10)',
]) {
  test('reject ' + source, () =>
    assert.throws(() => evaluate('<box>{' + source + '}</box>')),
  )
}
test('limits input and expanded trees', () => {
  assert.throws(() => compile(' '.repeat(25000)))
  const xs = JSON.stringify(Array(25).fill(1))
  assert.throws(() =>
    evaluate(
      'const xs=' +
        xs +
        ';\n<box>{xs.map(x=><row>{xs.map(y=><text>{y}</text>)}</row>)}</box>',
    ),
  )
})
test('every prompt example renders', () => {
  let text
  apply({ systemPrompt: { section: (v) => (text = v.text) } })
  const blocks = [...text.matchAll(/```iui\n([\s\S]*?)\n```/g)]
  assert.equal(blocks.length, 2)
  for (const m of blocks) assert.equal(evaluate(m[1]).tag, 'box')
})
