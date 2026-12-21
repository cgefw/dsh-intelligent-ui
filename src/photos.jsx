import React from 'react'
import { pictures, validTopic } from './media.js'
const setting = 'dsh.iui.commons.enabled'
function enabled() {
  try {
    return window.localStorage.getItem(setting) === 'yes'
  } catch {
    return false
  }
}

function Picture({ topic, label, count }) {
  const [images, show] = React.useState(null)
  const [bad, hide] = React.useState([])
  React.useEffect(() => {
    let here = true
    pictures(topic).then((list) => {
      if (here) show(list)
    })
    return () => {
      here = false
    }
  }, [topic])
  if (!images)
    return (
      <div className="iu-loading" role="status">
        {label} · 加载配图…
      </div>
    )
  const list = images.filter((item) => !bad.includes(item.src)).slice(0, count)
  if (!list.length)
    return <div className="iu-muted">{label} · 暂无可用配图</div>
  return (
    <div className={'iu-mosaic iu-count-' + list.length}>
      {list.map((img, i) => (
        <figure key={img.src}>
          <a
            href={img.source}
            rel="noreferrer noopener"
            target="_blank"
            title={img.title}
          >
            <img
              alt={label + ' · ' + img.title}
              src={img.src}
              referrerPolicy="no-referrer"
              decoding="async"
              fetchPriority={i === 0 ? 'high' : 'auto'}
              onError={() => hide((prev) => [...prev, img.src])}
            />
            <figcaption
              title={[img.artist, img.license].filter(Boolean).join(' · ')}
            >
              {i === 0 && <strong>{label}</strong>}
              <span>
                {[img.artist, img.license].filter(Boolean).join(' · ')}
              </span>
            </figcaption>
          </a>
        </figure>
      ))}
    </div>
  )
}
export function Photos({ topics, labels }) {
  const [auto, setAuto] = React.useState(enabled)
  const [once, setOnce] = React.useState(false)
  const supplied = Array.isArray(topics) ? topics : [topics]
  const titles = [...new Set(supplied.filter(validTopic))].slice(0, 3)
  function toggle() {
    try {
      window.localStorage.setItem(setting, auto ? 'no' : 'yes')
    } catch {}
    setOnce(false)
    setAuto(!auto)
    window.dispatchEvent(new window.Event('iu-pictures'))
  }
  React.useEffect(() => {
    const refresh = () => {
      setAuto(enabled())
      setOnce(false)
    }
    window.addEventListener('iu-pictures', refresh)
    return () => window.removeEventListener('iu-pictures', refresh)
  }, [])
  if (!titles.length) return null
  return (
    <div className="iu-photos">
      {auto || once ? (
        <div
          className="iu-album"
          data-count={titles.length}
          style={{ '--iu-count': titles.length }}
        >
          {titles.map((t) => (
            <Picture
              topic={t}
              key={t}
              label={
                Array.isArray(labels) ? labels[supplied.indexOf(t)] || t : t
              }
              count={titles.length === 1 ? 3 : 1}
            />
          ))}
        </div>
      ) : (
        <div className="iu-muted">
          将向 Wikimedia 查询公开图片 · {titles.join(' / ')}
        </div>
      )}
      <div className="iu-credit">
        {auto || once ? (
          <span>Wikimedia 检索配图 · 点击查看来源及许可</span>
        ) : (
          <button type="button" onClick={() => setOnce(true)}>
            仅本次加载
          </button>
        )}
        <button type="button" onClick={toggle}>
          {auto ? '关闭自动配图' : '启用自动配图'}
        </button>
      </div>
    </div>
  )
}
