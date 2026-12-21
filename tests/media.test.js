import assert from 'node:assert/strict'
import test from 'node:test'
import { lookup, pictures, validTopic } from '../src/media.js'

const src =
  'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ab/Example.jpg/500px-Example.jpg'
function fake(thumburl = src) {
  return {
    title: 'File:Example.jpg',
    pageid: 21,
    imageinfo: [
      {
        thumburl,
        thumbwidth: 500,
        thumbheight: 400,
        extmetadata: {
          LicenseShortName: { value: 'CC BY 4.0' },
          Artist: { value: '<a href="x">A &amp; B</a>' },
        },
      },
    ],
  }
}
const response = (body) => ({
  ok: true,
  headers: new Headers(),
  json: async () => body,
})
test('topic grammar rejects URLs, credentials and unbounded input', async () => {
  for (const v of [
    'https://example.org',
    'a@b.org',
    'foo_bar',
    'x'.repeat(99),
    'Room 305',
    '\n',
    'A|B',
    42,
  ]) {
    assert.equal(validTopic(v), false)
    assert.deepEqual(await lookup(v), [])
  }
  assert.ok(validTopic('Oslo, Norway'))
})
test('only approved thumbnail hosts, safe links and plain text credits survive', async (t) => {
  t.mock.method(globalThis, 'fetch', async (url, opts) => {
    assert.equal(new URL(url).hostname, 'commons.wikimedia.org')
    assert.equal(opts.referrerPolicy, 'no-referrer')
    assert.equal(opts.credentials, 'omit')
    assert.equal(opts.redirect, 'error')
    return response({
      query: {
        pages: [
          fake(src + '?tracking=x'),
          fake(src.replace('org/', 'org.example.org/')),
          fake('javascript:alert(1)'),
          fake('data:text/html,test'),
        ],
      },
    })
  })
  assert.deepEqual(await lookup('Example'), [
    {
      src,
      source: 'https://commons.wikimedia.org/?curid=21',
      artist: 'A & B',
      title: 'Example.jpg',
      license: 'CC BY 4.0',
    },
  ])
})
test('search overload falls back to an article, cached across components', async (t) => {
  const requests = []
  t.mock.method(globalThis, 'fetch', async (url) => {
    requests.push(url)
    if (requests.length === 1) return response({ error: { code: 'busy' } })
    if (requests.length === 2)
      return response({
        items: [{ title: 'File:Example.jpg' }, { title: 'File:Other.svg' }],
      })
    return response({ query: { pages: [fake()] } })
  })
  const [a, b] = await Promise.all([
    pictures('Snow leopard'),
    pictures('Snow leopard'),
  ])
  assert.equal(a[0].src, src)
  assert.equal(a, b)
  assert.equal(requests.length, 3)
  assert.equal(new URL(requests[1]).hostname, 'en.wikipedia.org')
  assert.equal(
    new URL(requests[2]).searchParams.get('titles'),
    'File:Example.jpg',
  )
})
