// Browser-tab lifetime only. Do not store the answer or its text fields.
export function storageKey(element, sessionId, source) {
  const seat = element?.closest('[data-chat-node-key]')
  if (!sessionId || !seat) return null
  const position = [...seat.querySelectorAll('.iu-panel')].indexOf(element)
  let hash = 2166136261
  for (let i = 0; i < source.length; i++)
    hash = Math.imul(hash ^ source.charCodeAt(i), 16777619)
  return [
    'dsh.iui.1',
    sessionId,
    seat.dataset.chatNodeKey,
    position,
    hash >>> 0,
  ].join(':')
}
export function remember(key, edits) {
  try {
    const fields = Object.entries(edits).filter(
      ([, v]) => typeof v === 'boolean' || Number.isFinite(v),
    )
    if (fields.length)
      sessionStorage.setItem(key, JSON.stringify(Object.fromEntries(fields)))
    else sessionStorage.removeItem(key)
  } catch {
    /* Storage is optional. */
  }
}
export function restore(key) {
  try {
    const saved = JSON.parse(sessionStorage.getItem(key))
    if (saved && typeof saved === 'object')
      return Object.fromEntries(
        Object.entries(saved).filter(
          ([, v]) => typeof v === 'boolean' || Number.isFinite(v),
        ),
      )
  } catch {}
  return {}
}
