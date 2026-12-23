import { lazy, Suspense, useState } from 'react'
import { useLab } from '../store.js'
import { interpret } from '../../engine/nlu.js'
import { Icon } from '../../components/ui.jsx'
import { QUICK } from './content.js'

const HeroShape = lazy(() => import('./HeroShape.jsx'))

const SHAPES = [
  { id: 'sinc', name: 'تابع سینک' },
  { id: 'packet', name: 'بسته‌موج' },
  { id: 'torus', name: 'حلقه‌ی هارمونیک' }
]

const FLOATS = [
  { tab: 'conv', title: 'کانولوشن قدم‌به‌قدم', sub: 'x[k]·h[n−k]', tag: 'سه‌بعدی', color: 'var(--hi)' },
  { tab: 'ft', title: 'تبدیل فوریه و نمونه‌برداری', sub: 'X(jω)', tag: 'طیف زنده', color: 'var(--violet)' },
  { tab: 'systems', title: 'خواص سیستم', sub: 'y = T{x}', tag: 'با مثال نقض', color: 'var(--green)' }
]

export function run(q) {
  const r = interpret(q)
  if (r.ok && r.patches.length) {
    useLab.getState().apply(r.patches)
    if (r.play) useLab.getState().patch('four', { audio: r.play })
    return ''
  }
  return r.reply
}

export default function Hero() {
  const setTab = useLab(s => s.setTab)
  const [shape, setShape] = useState(SHAPES[0])
  const [text, setText] = useState('')
  const [reply, setReply] = useState('')

  const submit = e => {
    e.preventDefault()
    if (text.trim()) setReply(run(text))
  }

  return (
    <section className="x-hero">
      <div className="x-stage">
        <Suspense fallback={null}>
          <HeroShape shape={shape} />
        </Suspense>
        <div className="x-switch" role="group" aria-label="شکل نمایش داده‌شده">
          {SHAPES.map(s => (
            <button key={s.id} aria-pressed={s === shape} onClick={() => setShape(s)}>
              {s.name}
            </button>
          ))}
        </div>
      </div>
      <div className="x-wrap x-hero-in">
        <div className="x-copy">
          <span className="x-eyebrow">آزمایشگاه تعاملی سیگنال و سیستم</span>
          <h1>
            هر موج را باز کن.<em>ببین از چه ساخته شده.</em>
          </h1>
          <p>سیگنال، سیستم، کانولوشن و فوریه در یک جا: پارامتر را تغییر بده و نتیجه را همان لحظه ببین و بشنو.</p>
          <form className="x-composer" onSubmit={submit}>
            <label htmlFor="x-q">چه می‌خواهی ببینی؟</label>
            <div>
              <Icon name="search" />
              <input
                id="x-q"
                value={text}
                onChange={e => (setText(e.target.value), setReply(''))}
                placeholder="موج مربعی با ۱۵ هارمونیک"
              />
              <button type="submit" className="x-btn">
                بساز
              </button>
            </div>
            {reply && <p role="status">{reply}</p>}
          </form>
          <ul className="x-quick" aria-label="مثال‌های آماده">
            {[9, 6, 4, 0].map(i => (
              <li key={i}>
                <button onClick={() => run(QUICK[i].q)}>{QUICK[i].t}</button>
              </li>
            ))}
          </ul>
        </div>
        {FLOATS.map((f, i) => (
          <button
            key={f.tab}
            className={`x-float f${i}`}
            style={{ '--c': f.color, '--d': `${0.9 + i * 0.18}s` }}
            onClick={() => setTab(f.tab)}
          >
            <span>
              <i>
                <Icon name={f.tab} size={19} />
              </i>
              <span>
                <b>{f.title}</b>
                <small dir="ltr">{f.sub}</small>
              </span>
              <em>{f.tag}</em>
            </span>
          </button>
        ))}
      </div>
    </section>
  )
}
