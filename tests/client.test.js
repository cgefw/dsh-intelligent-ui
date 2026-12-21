import { JSDOM } from 'jsdom'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import React, { act } from 'react'
const { window } = new JSDOM(
  '<main data-chat-node-key="answer"><div id="mount"></div></main>',
  { url: 'https://example.org' },
)
Object.assign(globalThis, {
  window,
  document: window.document,
  sessionStorage: window.sessionStorage,
  IS_REACT_ACT_ENVIRONMENT: true,
})
const { createRoot } = await import('react-dom/client')
let Panel
window.__ModuleLoader__ = {
  load({ factory }) {
    const plugin = factory(createRequire(import.meta.url))
    plugin.apply({
      slots: {
        inject: (_, f) => f(),
        register: ({ name, key }, fn) => {
          assert.equal(name, 'conversation.chat.markdown.fence')
          assert.equal(key, 'iui')
          Panel = fn
        },
      },
    })
  },
}
await import('../lib/client.js')
const mount = document.getElementById('mount')
const root = createRoot(mount)
const show = (code, sessionId = 'demo', streaming = false) =>
  act(() =>
    root.render(
      React.createElement(Panel, { code, sessionId, streaming }, 'fallback'),
    ),
  )
const load = (name) => readFileSync('examples/' + name + '.iui', 'utf8')
const click = (el) => act(() => el.click())
const get = (s) => mount.querySelector(s)
test('host bundle, selection and reset', async () => {
  await show(load('runs'))
  await click(get('[aria-label^="第5次"]'))
  assert.match(get('.iu-row').textContent, /102秒/)
  await click(get('.iu-reset'))
  assert.match(get('.iu-row').textContent, /25\.7/)
})
test('checkbox survives streamed changes and remounts in the same session only', async () => {
  const code = load('checklist')
  await show(code.slice(0, code.indexOf('检查护照')), 'a', true)
  await click(get('input'))
  await show(code, 'a')
  assert.equal(get('input').checked, true)
  await show(code, 'b')
  assert.equal(get('input').checked, false)
  await show(code, 'a')
  assert.equal(get('input').checked, true)
})
test('invalid markup, network elements, and arbitrary styling are inert', async () => {
  await show('<box><iframe src="https://example.org"/></box>', 'c')
  assert.equal(mount.textContent, 'fallback')
  await show(
    '<box><svg><circle fill="url(https://example.org)" style="color:red" r={3}/></svg></box>',
    'd',
  )
  assert.equal(get('circle').hasAttribute('fill'), false)
  assert.equal(get('circle').hasAttribute('style'), false)
})
test('diff has local switching', async () => {
  await show('<box><diff before="周二上线" after="周四上线"/></box>', 'e')
  assert.equal(get('ins').textContent, '四')
  await click(get('.iu-tabs button:nth-child(2)'))
  assert.match(get('.iu-box').textContent, /周二上线/)
})
test('orbit slider moves the moon without replacing the control', async () => {
  await show(load('orbit'), 'f')
  const range = get('input')
  const moon = () => get('svg circle:last-child').getAttribute('cx')
  assert.equal(moon(), '218')
  await act(() => {
    Object.getOwnPropertyDescriptor(
      window.HTMLInputElement.prototype,
      'value',
    ).set.call(range, '180')
    range.dispatchEvent(new window.Event('input', { bubbles: true }))
  })
  assert.equal(range, get('input'))
  assert.equal(moon(), '102')
  assert.match(get('.iu-row').textContent, /13.7/)
})
test('tabs and stepper share derived values', async () => {
  await show(load('coffee'), 'g')
  await click(get('.iu-tabs button:nth-child(3)'))
  await click(get('.iu-step button:last-child'))
  assert.match(get('.iu-grid').textContent, /810ml/)
})
