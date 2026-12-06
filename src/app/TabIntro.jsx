import { useEffect, useState } from 'react'
import { useLab } from './store.js'
import { GUIDE } from './guide.js'
import { Icon } from '../components/ui.jsx'
import { interpret } from '../engine/nlu.js'

const KEY = 'signal-lab-intro'

function read() {
  try {
    return JSON.parse(localStorage.getItem(KEY) || '{}')
  } catch {
    return {}
  }
}

function write(v) {
  try {
    localStorage.setItem(KEY, JSON.stringify(v))
  } catch {
    return
  }
}

export default function TabIntro({ tab }) {
  const info = GUIDE[tab]
  const initial = t => {
    const v = read()[t]
    return v === undefined ? window.innerWidth < 760 : !!v
  }
  const [hidden, setHidden] = useState(() => initial(tab))

  useEffect(() => {
    setHidden(initial(tab))
  }, [tab])

  if (!info) return null

  const toggle = v => {
    setHidden(v)
    write({ ...read(), [tab]: v })
  }

  const tryIt = q => {
    const r = interpret(q)
    if (r.ok) useLab.getState().apply(r.patches)
  }

  if (hidden) {
    return (
      <div className="intro mini">
        <button className="intro-open" onClick={() => toggle(false)}>
          <Icon name={tab} size={15} />
          <b>{info.title}</b>
          <span>{info.tagline}</span>
          <em>راهنما</em>
        </button>
      </div>
    )
  }

  return (
    <div className="intro">
      <div className="intro-ic">
        <Icon name={tab} size={26} />
      </div>
      <div className="intro-body">
        <div className="intro-h">
          <small>{info.chapter}</small>
          <h2>{info.title}</h2>
        </div>
        <p className="intro-t">{info.tagline}</p>
        <p className="intro-w">{info.what}</p>
        <ol className="intro-s">
          {info.steps.map((s, i) => (
            <li key={i}>
              <i>{i + 1}</i>
              {s}
            </li>
          ))}
        </ol>
        {info.ask.length > 0 && (
          <div className="intro-a">
            <span>امتحان کن:</span>
            {info.ask.map(q => (
              <button key={q} className="chip" onClick={() => tryIt(q)}>
                {q}
              </button>
            ))}
          </div>
        )}
      </div>
      <button className="ib intro-x" aria-label="بستن راهنما" onClick={() => toggle(true)}>
        <Icon name="close" size={16} />
      </button>
    </div>
  )
}
