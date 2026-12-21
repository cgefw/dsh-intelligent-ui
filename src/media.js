// Constrain the search syntax. This cannot determine if a topic is confidential.
const commons = 'https://commons.wikimedia.org'
const wiki = 'https://en.wikipedia.org'
const api = commons + '/w/api.php?'
const cache = new Map()
const recent = []
export function validTopic(title) {
  return (
    typeof title === 'string' &&
    /^[A-Za-z][A-Za-z, ()'-]{0,56}$/.test(title) &&
    !/[A-Za-z]{26}/.test(title) &&
    title.trim() === title
  )
}

async function get(url) {
  const res = await fetch(url, {
    credentials: 'omit',
    referrerPolicy: 'no-referrer',
    redirect: 'error',
    signal: AbortSignal.timeout(4300),
  })
  if (!res.ok || Number(res.headers.get('content-length')) > 1500000)
    throw Error('Media unavailable')
  return res.json()
}
function plain(value) {
  return String(value ?? '')
    .replace(/<[^>]*>/g, ' ')
    .replaceAll('&amp;', '&')
    .replace(/[\s\u200b]+/g, ' ')
    .trim()
}
function photo(page) {
  const file = page.imageinfo?.[0]
  const meta = file?.extmetadata
  const license = plain(meta?.LicenseShortName?.value)
  const artist = plain(meta?.Artist?.value)
  if (
    !file ||
    !license ||
    !Number.isSafeInteger(page.pageid) ||
    page.pageid <= 0 ||
    !/\.(jpe?g|png|webp)$/i.test(page.title) ||
    !/\.(jpe?g|png|webp)(\?|$)/i.test(file.thumburl ?? '') ||
    !/^https:\/\/(?:thumb|upload)\.wikimedia\.org\/wikipedia\/commons\/(?:thumb\/)?[a-f0-9]\/[a-f0-9]{2}\/[^?#\\\s]+(\?[^#]*)?$/i.test(
      file.thumburl ?? '',
    )
  )
    return
  if (!artist && !/public domain|CC0/i.test(license)) return
  const ratio = file.thumbwidth / file.thumbheight
  if (!(ratio >= 0.48 && ratio <= 2.65)) return
  return {
    src: file.thumburl.split('?')[0],
    source: commons + '/?curid=' + page.pageid,
    title: page.title.slice(5).replaceAll('_', ' '),
    artist,
    license,
  }
}

export async function lookup(topic) {
  if (!validTopic(topic)) return []
  const params = {
    action: 'query',
    format: 'json',
    formatversion: '2',
    origin: '*',
    prop: 'imageinfo',
    iiprop: 'url|extmetadata',
    iiextmetadatafilter: 'Artist|LicenseShortName',
    iiurlwidth: '500',
  }
  const files = async (query) => {
    const result = await get(api + new URLSearchParams({ ...params, ...query }))
    return (result.query?.pages ?? [])
      .sort((a, b) => a.index - b.index)
      .map(photo)
      .filter(Boolean)
  }
  const phrase = topic
    .toLowerCase()
    .replace(/[^a-z]+/g, ' ')
    .trim()
  const words = phrase.split(' ').filter((w) => w.length > 2)
  const score = (img) => {
    const title = img.title.toLowerCase().replace(/[^a-z]+/g, ' ')
    const parts = title.split(' ')
    return (
      ((' ' + title + ' ').includes(' ' + phrase + ' ') ? 10 : 0) +
      words.filter((w) => parts.includes(w)).length
    )
  }
  const rank = (list) => list.sort((a, b) => score(b) - score(a))
  try {
    const hits = await files({
      generator: 'search',
      gsrnamespace: '6',
      gsrlimit: '7',
      gsrsearch: topic + ' filetype:bitmap',
    })
    if (hits.length) return rank(hits)
  } catch {
    /* An exact article can still be available when search is busy. */
  }
  const article = await get(
    wiki +
      '/api/rest_v1/page/media-list/' +
      encodeURIComponent(topic.replaceAll(' ', '_')),
  )
  const names = (article.items ?? [])
    .map((x) => x.title)
    .filter((name) => /^File:[^|]{1,230}\.jpe?g$/i.test(name))
    .slice(0, 8)
  if (!names.length) return []
  return rank(await files({ titles: names.join('|') }))
}

export function pictures(topic) {
  if (!validTopic(topic)) return Promise.resolve([])
  const now = Date.now(),
    previous = cache.get(topic)
  if (previous && now - previous.time < 600000) return previous.data
  while (recent.length && recent[0] < now - 60000) recent.shift()
  if (recent.length >= 15) return Promise.resolve([])
  recent.push(now)
  if (cache.size >= 40) cache.delete(cache.keys().next().value)
  const data = lookup(topic)
    .catch(() => [])
    .then((results) => {
      if (!results.length) cache.delete(topic)
      return results
    })
  cache.set(topic, { time: now, data })
  return data
}
