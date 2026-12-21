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
const tabs = `const [p,choose]=useState(0);
<box>
  <title>Delivery</title>
  <tabs options={["Same day","Standard"]} value={p} onChange={choose}/>
  <row><metric label="Cost" value={[12,4][p]} unit="€"/><badge>{["Door","Pickup"][p]}</badge></row>
  <text>{["By noon","Two days"][p]}</text>
  <row><button onClick={()=>choose(0)}>Fast</button><button onClick={()=>choose(1)}>Slow</button></row>
</box>`
test('read-only alternatives are visible together and duplicates disappear', async () => {
  await show(tabs, 'static')
  assert.equal(mount.querySelectorAll('tbody tr').length, 2)
  assert.equal(get('button'), null)
  assert.match(
    get('tbody').textContent,
    /Same day12€DoorBy noonStandard4€PickupTwo days/,
  )
})
test('only redundant actions are pruned even while streaming', async () => {
  await show(
    tabs.replace(
      '</box>',
      '<button onClick={()=>choose(1-p)}>Toggle</button></box>',
    ),
    'toggle',
    true,
  )
  assert.equal(mount.querySelectorAll('.iu-btn').length, 1)
  await click(get('.iu-btn'))
  assert.match(get('.iu-metric').textContent, /4€/)
})
test('independent state and out-of-range actions are retained', async () => {
  await show(
    'const [k,setK]=useState(0);\n' +
      tabs.replace(
        '</box>',
        '<button onClick={()=>setK(1)}>Other</button><button onClick={()=>choose(2)}>More</button></box>',
      ),
    'more',
  )
  assert.equal(mount.querySelectorAll('.iu-btn').length, 2)
  assert.equal(mount.querySelectorAll('.iu-tabs button').length, 2)
})
test('computed table updates across the break-even point', async () => {
  await show(load('plans'), 'plans')
  assert.match(get('tbody').textContent, /492 元/)
  for (const [n, verdict] of [
    [30, '费用相同'],
    [40, '包月更省'],
  ]) {
    const range = get('input')
    await act(() => {
      Object.getOwnPropertyDescriptor(
        window.HTMLInputElement.prototype,
        'value',
      ).set.call(range, String(n))
      range.dispatchEvent(new window.Event('input', { bubbles: true }))
    })
    assert.equal(get('.iu-badge').textContent, verdict)
  }
})
test('flow handles parallel stages, groups and captions', async () => {
  await show(load('flow'), 'flow')
  assert.equal(mount.querySelectorAll('.iu-group').length, 2)
  assert.equal(mount.querySelectorAll('.iu-branch').length, 9)
  assert.match(get('figcaption').textContent, /校验/)
})
test('invalid table shapes and non-allowlisted flow children fail closed', async () => {
  await show(
    '<box><table headers={["a"]}><row cells={[1,2]}/></table></box>',
    'badtable',
  )
  assert.equal(mount.textContent, 'fallback')
  await show('<box><flow><img/></flow></box>', 'badflow')
  assert.equal(mount.textContent, 'fallback')
})
test('stage names survive both single and parallel values', async () => {
  await show(
    '<box><flow><stage label="Start" items={["120"]}/><stage label="Checks" items={["Red","Blue"]}/></flow></box>',
    'stage',
  )
  assert.match(get('.iu-flow').textContent, /Start · 120ChecksRedBlue/)
})
test('switching to a table on completion does not leave an irrelevant reset', async () => {
  await show(tabs, 'finish', true)
  await click(get('.iu-tabs button:last-child'))
  await show(tabs, 'finish', false)
  assert.equal(get('button'), null)
  assert.ok(get('table'))
})
test('parallel branches keep separate explanatory details', async () => {
  await show(
    '<box><flow><group parallel={true}><stage label="Air" detail="Next day"/><stage label="Rail" detail="Three days"/></group></flow></box>',
    'parallel',
  )
  assert.equal(mount.querySelectorAll('.iu-stage').length, 1)
  assert.equal(mount.querySelectorAll('.iu-branch small').length, 2)
})
test('an empty parallel group during streaming cannot lock the final answer in fallback', async () => {
  const code =
    '<box><flow><stage label="Input"/><group parallel={true}><stage label="One"/><stage label="Two"/></group></flow></box>'
  await show(
    code.slice(0, code.indexOf('<stage label="One"')),
    'partial-flow',
    true,
  )
  await show(code, 'partial-flow', false)
  assert.equal(mount.querySelectorAll('.iu-branch').length, 3)
})
test('partial reports preserve existing edits through the last token', async () => {
  const prefix =
    'const [x,setX]=useState(false);\n<box><checkbox checked={x} label="Ready" onChange={setX}/>'
  await show(prefix, 'editFlow', true)
  await click(get('input'))
  const group = prefix + '<flow><group parallel={true}>'
  await show(group, 'editFlow', true)
  assert.equal(get('input').checked, true)
  await show(
    group + '<stage label="Yes"/><stage label="No"/></group></flow></box>',
    'editFlow',
    false,
  )
  assert.equal(get('input').checked, true)
  assert.ok(get('figure'))
})
test('grouped checklist keeps progress through streaming and resets once', async () => {
  const initial =
    '<box><checklist title="Launch"><group label="Build" items={["Test","Pack"]}/>'
  await show(initial, 'progress', true)
  await click(get('input'))
  await show(
    initial + '<group label="Ship" items={["Publish"]}/></checklist></box>',
    'progress',
  )
  assert.equal(get('[aria-live]').textContent, '1 / 3')
  assert.equal(mount.querySelectorAll('.iu-check').length, 3)
  await click(get('.iu-reset'))
  assert.equal(get('[aria-live]').textContent, '0 / 3')
})
test('legacy count expressions and arrow glyphs render without embedded URLs', async () => {
  await show(
    '<box><text>{[true,false,true].filter(Boolean).length}</text><svg><arrow x1={1} x2={28} y1={2} y2={3} stroke="url(x)"/></svg></box>',
    'arrow',
  )
  assert.equal(get('.iu-text').textContent, '2')
  assert.equal(get('line').getAttribute('stroke'), 'currentColor')
  assert.ok(get('path'))
})
test('images start only on request, never from variables or arbitrary origins', async (t) => {
  let count = 0
  t.mock.method(globalThis, 'fetch', async (url) => {
    count++
    assert.equal(new URL(url).hostname, 'commons.wikimedia.org')
    return {
      ok: true,
      headers: new Headers(),
      json: async () => ({
        query: {
          pages: [
            {
              title: 'File:Example.jpg',
              pageid: 123,
              imageinfo: [
                {
                  thumburl:
                    'https://upload.wikimedia.org/wikipedia/commons/a/a1/Example.jpg',
                  thumbwidth: 500,
                  thumbheight: 350,
                  extmetadata: { LicenseShortName: { value: 'CC0' } },
                },
              ],
            },
          ],
        },
      }),
    }
  })
  await show('<box><photos topics={["https://example.org"]}/></box>', 'no-url')
  assert.equal(get('button'), null)
  await show(
    'const a="Fruit";\n<box><photos topics={[a]}/></box>',
    'no-dynamic',
  )
  assert.equal(get('button'), null)
  await show('<photos topics={["Green tea"]} labels={["茶"]}/>', 'gallery')
  assert.equal(count, 0)
  await click(get('button'))
  assert.equal(count, 1)
  assert.equal(get('a').href, 'https://commons.wikimedia.org/?curid=123')
  assert.equal(get('img').getAttribute('referrerpolicy'), 'no-referrer')
  assert.equal(get('strong').textContent, '茶')
  await click(get('.iu-credit button'))
  await show('<box><photos topics={["Green tea"]}/></box>', 'enabled')
  assert.equal(count, 1)
  assert.ok(get('img'))
  await click(get('.iu-credit button'))
  assert.equal(get('img'), null)
})
