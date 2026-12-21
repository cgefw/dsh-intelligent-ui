import React from 'react'
import { compile } from './compiler.js'
import { run } from './runtime.js'
import { view } from './view.jsx'
import { storageKey, remember, restore } from './storage.js'
import { AutoTail } from './automatic.jsx'
import css from './panel.css'

export const inject = ['slots']
export function apply(ctx) {
  const tail = 'conversation.chat.turnTail'
  ctx.slots.inject(tail, () =>
    ctx.slots.register(
      { name: tail, id: 'dsh-intelligent-ui/automatic', order: 70 },
      AutoTail,
    ),
  )
  const name = 'conversation.chat.markdown.fence'
  ctx.slots.inject(name, () =>
    ctx.slots.register(
      { name, key: 'iui', id: 'dsh-intelligent-ui/fence' },
      Panel,
    ),
  )
}

class Guard extends React.Component {
  state = { error: false }
  static getDerivedStateFromError() {
    return { error: true }
  }
  render() {
    return this.state.error ? this.props.fallback : this.props.children
  }
}
function Panel(props) {
  return (
    <Guard key={props.sessionId} fallback={props.children}>
      <Live {...props} />
    </Guard>
  )
}
function Live({ code, streaming, sessionId, children }) {
  const [edits, set] = React.useState({})
  const ref = React.useRef(null)
  const storage = React.useRef(null)
  const [failed, fail] = React.useState(false)
  React.useLayoutEffect(() => {
    if (streaming || !ref.current) return
    const key = storageKey(ref.current, sessionId, code)
    if (!key || storage.current === key) return
    storage.current = key
    const saved = restore(key)
    if (Object.keys(saved).length) set((prev) => ({ ...saved, ...prev }))
    else remember(key, edits)
  }, [streaming, sessionId, code])
  React.useEffect(() => {
    if (storage.current) remember(storage.current, edits)
  }, [edits])
  const last = React.useRef(null)
  const program = React.useMemo(() => {
    try {
      return compile(code, streaming)
    } catch {
      return null
    }
  }, [code, streaming])
  const change = (key, next) =>
    key === null ? fail(true) : set((prev) => ({ ...prev, [key]: next }))
  let ui
  try {
    if (program) ui = view(run(program, edits, change))
  } catch {}
  React.useEffect(() => {
    if (ui) last.current = ui
  }, [ui])
  if (failed || (!streaming && !ui)) return children
  if (!ui && !last.current)
    return <span style={{ opacity: 0.58 }}>正在生成交互界面…</span>
  return (
    <section ref={ref} className="iu-panel" aria-label="Intelligent UI">
      <style>{css}</style>
      {ui ?? last.current}
      {Object.keys(edits).length > 0 && (
        <button
          type="button"
          className="iu-reset"
          title="重置"
          aria-label="重置"
          onClick={() => set({})}
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M3 11a9 9 0 1 1 2 7M3 5v6h6" />
          </svg>
        </button>
      )}
    </section>
  )
}
