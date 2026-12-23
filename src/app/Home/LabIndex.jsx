import { TABS } from '../store.js'
import { GUIDE } from '../guide.js'
import { Icon } from '../../components/ui.jsx'
import { GLYPHS } from './glyphs.js'
import Reveal, { Head } from './Reveal.jsx'

const tilt = e => {
  if (e.pointerType === 'touch') return
  const el = e.currentTarget
  const r = el.getBoundingClientRect()
  el.style.setProperty('--rx', `${(0.5 - (e.clientY - r.top) / r.height) * 8}deg`)
  el.style.setProperty('--ry', `${((e.clientX - r.left) / r.width - 0.5) * 8}deg`)
}
const flat = e => {
  e.currentTarget.style.removeProperty('--rx')
  e.currentTarget.style.removeProperty('--ry')
}

export default function LabIndex({ onOpen }) {
  return (
    <section className="x-sec">
      <div className="x-wrap">
        <Head eyebrow="آزمایشگاه‌ها" title="از هر جا که گیر کرده‌ای شروع کن." />
        <ul className="x-labs">
          {TABS.map((t, i) => (
            <Reveal as="li" key={t.id} delay={(i % 3) * 0.07}>
              <button onClick={() => onOpen(t.id)} onPointerMove={tilt} onPointerLeave={flat}>
                <i>
                  <Icon name={t.id} size={22} />
                </i>
                <b>{GUIDE[t.id].title}</b>
                <span>{GUIDE[t.id].tagline}</span>
                <svg viewBox="-2 0 124 42" aria-hidden="true">
                  <path pathLength="1" d={GLYPHS[t.id]} />
                </svg>
              </button>
            </Reveal>
          ))}
        </ul>
        <Reveal className="x-cta">
          <h2>اولین سیگنالت را بساز.</h2>
          <p>نصب و ثبت‌نام لازم نیست؛ همه‌چیز داخل همین صفحه اجرا می‌شود.</p>
          <div>
            <button className="x-btn lg" onClick={() => onOpen('signals')}>
              شروع از سیگنال‌ها
            </button>
            <button className="x-btn ghost lg" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
              بازگشت به بالا
            </button>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
