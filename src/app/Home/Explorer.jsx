import { useState } from 'react'
import { useLab } from '../store.js'
import { SERIES, harmonics, partial, term } from './series.js'
import Reveal, { Head } from './Reveal.jsx'

const fa = n => n.toLocaleString('fa-IR', { maximumFractionDigits: 2 })
const line = (fn, h) =>
  Array.from({ length: 401 }, (_, i) => `${i ? 'L' : 'M'}${i * 2},${(h / 2 - fn(i / 200) * h * 0.34).toFixed(1)}`).join(
    ''
  )

export default function Explorer() {
  const [id, setId] = useState('square')
  const [n, setN] = useState(6)
  const series = SERIES.find(s => s.id === id)
  const hs = harmonics(series, n)
  const peak = Math.abs(hs[0].a)

  const open = () => {
    const { patch, setTab } = useLab.getState()
    patch('four', { wave: id, N: hs[hs.length - 1].k })
    setTab('fourier')
  }

  return (
    <section className="x-sec">
      <div className="x-wrap">
        <Head
          eyebrow="پیش‌نمایش زنده"
          title="هر موج، طیف خودش را دارد."
          text="یک کارت را انتخاب کن و تعداد هارمونیک‌ها را زیاد کن. شکل موج و دامنه‌ی ضریب‌ها با هم عوض می‌شوند."
        />
        <div className="x-explore">
          <div className="x-cards">
            {SERIES.map((s, i) => (
              <Reveal
                as="button"
                key={s.id}
                delay={i * 0.08}
                className="x-wcard"
                aria-pressed={s.id === id}
                onClick={() => setId(s.id)}
              >
                <b>موج {s.name}</b>
                <svg viewBox="0 0 800 100" preserveAspectRatio="none" aria-hidden="true">
                  <path d={line(t => partial(harmonics(s, 25), t), 100)} />
                </svg>
                <small dir="ltr">{s.formula}</small>
              </Reveal>
            ))}
          </div>
          <Reveal className="x-panel x-view" delay={0.1}>
            <header>
              <h3>بازسازی با {fa(n)} جمله</h3>
              <button className="x-btn ghost" onClick={open}>
                باز کردن در سری فوریه
              </button>
            </header>
            <svg
              className="x-wave"
              viewBox="0 0 800 260"
              role="img"
              aria-label={`جمع جزئی موج ${series.name} با ${n} جمله`}
            >
              <path className="axis" d="M0,130H800M200,0V260M400,0V260M600,0V260" />
              <path className="ghost" d={line(t => term(hs[0], t), 260)} />
              <path className="sum" d={line(t => partial(hs, t), 260)} />
            </svg>
            <div className="x-bars" dir="ltr" aria-label="دامنه‌ی هارمونیک‌ها">
              {hs.map(h => (
                <span key={h.k} title={`k=${h.k}`}>
                  <i style={{ height: `${Math.max(2, (Math.abs(h.a) / peak) * 100)}%` }} />
                  <small>{h.k}</small>
                </span>
              ))}
            </div>
            <label className="x-slider">
              <span>تعداد جمله‌ها</span>
              <input type="range" min="1" max="20" value={n} onChange={e => setN(+e.target.value)} />
              <output>{fa(n)}</output>
            </label>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
