import { useEffect, useRef, useState } from 'react'
import { useLab } from './store.js'
import { interpret, SUGGESTIONS } from '../engine/nlu.js'
import { Icon } from '../components/ui.jsx'

export default function Assistant() {
  const open = useLab(s => s.assistantOpen)
  const close = () => useLab.getState().openAssistant(false)
  const [text, setText] = useState('')
  const [log, setLog] = useState([
    { who: 'bot', text: 'سلام! بگو چه سیگنال، سیستم یا موجی را می‌خواهی؛ خودم تنظیمش می‌کنم.' }
  ])
  const inp = useRef(null)
  const end = useRef(null)

  useEffect(() => {
    if (open) setTimeout(() => inp.current && inp.current.focus(), 30)
  }, [open])

  useEffect(() => {
    if (end.current) end.current.scrollTop = end.current.scrollHeight
  }, [log])

  useEffect(() => {
    const onKey = e => {
      if (e.key === 'Escape' && useLab.getState().assistantOpen) close()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const run = raw => {
    const q = raw.trim()
    if (!q) return
    const r = interpret(q)
    if (r.patches.length) {
      useLab.getState().apply(r.patches)
      if (r.play) useLab.getState().patch('four', { audio: r.play })
    }
    setLog(l => [...l, { who: 'me', text: q }, { who: 'bot', text: r.reply, bad: !r.ok }])
    setText('')
    if (r.ok && r.patches.length) setTimeout(close, 650)
  }

  if (!open) return null
  return (
    <div className="modal" onMouseDown={e => e.target === e.currentTarget && close()}>
      <div className="dlg" role="dialog" aria-label="دستیار">
        <form
          onSubmit={e => {
            e.preventDefault()
            run(text)
          }}
        >
          <Icon name="search" />
          <input
            ref={inp}
            value={text}
            onChange={e => setText(e.target.value)}
            placeholder="مثلاً: موج مربعی با ۱۵ هارمونیک"
            aria-label="دستور"
          />
          <span className="kbd">Esc</span>
        </form>
        <div className="log" ref={end}>
          {log.map((m, i) => (
            <div key={i} className={`msg ${m.who} ${m.bad ? 'bad' : ''}`}>
              {m.text}
            </div>
          ))}
        </div>
        <div className="sugg">
          <div className="chips">
            {SUGGESTIONS.map(s => (
              <button key={s} className="chip" onClick={() => run(s)}>
                {s}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
