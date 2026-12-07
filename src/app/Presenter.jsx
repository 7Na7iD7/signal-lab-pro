import { useEffect, useState } from 'react'
import { useLab } from './store.js'
import { SCRIPT } from './presentation.js'

export default function Presenter() {
  const on = useLab(s => s.presenting)
  const [i, setI] = useState(0)
  const [auto, setAuto] = useState(false)
  const go = n => setI(Math.max(0, Math.min(SCRIPT.length - 1, n)))

  useEffect(() => {
    if (!on) return
    useLab.getState().apply(SCRIPT[i].do)
  }, [on, i])

  useEffect(() => {
    if (!on) return
    const onKey = e => {
      const k = e.key
      if (k === 'ArrowLeft' || k === 'PageDown') go(i + 1) // در راست‌به‌چپ، چپ یعنی «بعدی»
      else if (k === 'ArrowRight' || k === 'PageUp') go(i - 1)
      else if (k === ' ') setAuto(a => !a)
      else if (k === 'Escape') useLab.getState().setPresenting(false)
      else return
      e.preventDefault()
      e.stopPropagation()
    }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [on, i])

  useEffect(() => {
    if (!on || !auto) return
    if (i >= SCRIPT.length - 1) return setAuto(false)
    const t = setTimeout(() => go(i + 1), SCRIPT[i].dur * 1000)
    return () => clearTimeout(t)
  }, [on, auto, i])

  useEffect(() => { if (on) setI(0) }, [on])
  if (!on) return null
  return (
    <div className="pres" role="region" aria-label="حالت ارائه">
      <div className="pres-bar" style={{ width: `${((i + 1) / SCRIPT.length) * 100}%` }} />
      <p className="pres-cap" aria-live="polite">{SCRIPT[i].cap}</p>
      <div className="pres-ctl">
        <button onClick={() => go(i - 1)} disabled={!i}>→ قبلی</button>
        <span>{i + 1} / {SCRIPT.length}</span>
        <button onClick={() => go(i + 1)} disabled={i === SCRIPT.length - 1}>بعدی ←</button>
        <button className={auto ? 'on' : ''} onClick={() => setAuto(a => !a)}>{auto ? 'توقف خودکار' : 'پخش خودکار'}</button>
        <button onClick={() => useLab.getState().setPresenting(false)}>خروج (Esc)</button>
      </div>
    </div>
  )
}
