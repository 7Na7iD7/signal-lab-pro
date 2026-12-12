import { useEffect, useRef, useState } from 'react'
import { useLab, TABS } from '../store.js'
import { GUIDE } from '../guide.js'
import { interpret } from '../../engine/nlu.js'
import ShaderBG from '../ShaderBG.jsx'
import { ORDER, CAT, QUICK, MARQUEE, SORTS, FILTERS, LabCard, MAP, QCATS, STEPS } from './data.jsx'

export default function Home() {
  const setTab = useLab(s => s.setTab)
  const [f, setF] = useState('همه'), [sort, setSort] = useState('featured'), [qc, setQc] = useState('همه')
  const bar = useRef()
  const go = id => setTab(id)
  const goMap = id => { if (id.includes(':')) { const [tab, mode] = id.split(':'); useLab.getState().patch('ft', { mode }); setTab(tab) } else setTab(id) }
  const jump = id => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  const quick = q => { const r = interpret(q); if (r.ok) useLab.getState().apply(r.patches) }

  useEffect(() => {
    const on = () => { const h = document.documentElement; if (bar.current) bar.current.style.transform = `scaleX(${Math.min(1, window.scrollY / Math.max(1, h.scrollHeight - h.clientHeight))})` }
    window.addEventListener('scroll', on, { passive: true }); on()
    return () => window.removeEventListener('scroll', on)
  }, [])
  useEffect(() => {
    const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && (e.target.classList.add('in'), io.unobserve(e.target))), { threshold: 0.12 })
    document.querySelectorAll('.rv').forEach(e => io.observe(e))
    return () => io.disconnect()
  }, [f, sort, qc])

  const labs = ORDER[sort].map(id => TABS.find(t => t.id === id)).filter(t => t && (f === 'همه' || CAT[t.id] === f))
  const quicks = QUICK.filter(x => qc === 'همه' || x.c === qc)
  return (
    <div className="home sh">
      <i className="sh-prog" ref={bar} aria-hidden="true" />
      <button className="sh-ann" onClick={() => go('blk')}><span>تازه</span> نمودار بلوکی تودرتو و مکان هندسی ریشه‌ها در سه‌بعدی <b>ببین ←</b></button>

      <section className="sh-hero">
        <ShaderBG />
        <div className="sh-hero-in">
          <span className="sh-pill">درس سیگنال و سیستم · تعاملی · آفلاین</span>
          <h1>سیگنال‌ها را ببین،<br />مثل موج که حرکت می‌کند.</h1>
          <p>کتابخانه‌ای از آزمایشگاه‌های زنده: بکش، تغییر بده و همان لحظه طیف، پاسخ و سطح سه‌بعدی را ببین.</p>
          <div className="sh-cta">
            <button className="sh-btn solid" onClick={() => go('signals')}>شروع یادگیری ←</button>
            <button className="sh-btn" onClick={() => jump('library')}>مرور کتابخانه</button>
          </div>
          <nav className="sh-anch" aria-label="پرش به بخش‌ها">
            {[['library', 'کتابخانه'], ['map', 'نقشه‌ی جزوه'], ['quick', 'امتحان سریع'], ['flow', 'روند کار']].map(([id, l]) => <button key={id} onClick={() => jump(id)}>{l}</button>)}
          </nav>
          <small className="sh-proof">{TABS.length} آزمایشگاه · {QUICK.length} مثال آماده · سطح سه‌بعدی در هر آزمایشگاه</small>
        </div>
      </section>

      <div className="sh-marq" dir="ltr" aria-hidden="true">
        <div>{[...MARQUEE, ...MARQUEE].map((m, i) => <span key={i}>{m}<i>✦</i></span>)}</div>
      </div>

      <section className="sh-sec" id="library">
        <header className="sh-head rv"><small>{labs.length} از {TABS.length} آزمایشگاه</small><h2>کتابخانه، یک‌جا</h2><p>روی هر کارت ببر تا پیش‌نمایش زنده‌اش را ببینی.</p></header>
        <div className="sh-filters rv" role="tablist" aria-label="مرتب‌سازی">{SORTS.map(([k, l]) => <button key={k} role="tab" aria-selected={sort === k} className={sort === k ? 'on solid' : ''} onClick={() => setSort(k)}>{l}</button>)}</div>
        <div className="sh-filters rv" role="tablist" aria-label="دسته">{FILTERS.map(x => <button key={x} role="tab" aria-selected={f === x} className={f === x ? 'on' : ''} onClick={() => setF(x)}>{x}</button>)}</div>
        <div className="sh-grid">{labs.map(t => <LabCard key={t.id} t={t} onGo={go} />)}</div>
      </section>

      <section className="sh-sec" id="map">
        <header className="sh-head rv"><small>جزوه ← سایت</small><h2>نقشه‌ی جزوه‌ی استاد</h2><p>هر فصل جزوه به آزمایشگاه‌های مربوطش وصل است.</p></header>
        <div className="sh-map">
          {MAP.map(m => (
            <article key={m.n} className="rv">
              <em>{m.n}</em><div><b>{m.t}</b><small>{m.p}</small></div>
              <div className="sh-chips">{m.labs.map(([id, l]) => <button key={id} onClick={() => goMap(id)}>{l} ←</button>)}</div>
            </article>
          ))}
        </div>
      </section>

      <section className="sh-sec" id="quick">
        <header className="sh-head rv"><small>یک تکه در هر بار</small><h2>امتحان سریع</h2><p>یکی را بزن؛ تنظیمات خودکار چیده می‌شود.</p></header>
        <div className="sh-filters rv" role="tablist" aria-label="دسته‌ی مثال">{QCATS.map(x => <button key={x} role="tab" aria-selected={qc === x} className={qc === x ? 'on' : ''} onClick={() => setQc(x)}>{x}</button>)}</div>
        <div className="sh-quick">{quicks.map(x => <button key={x.q} className="rv" onClick={() => quick(x.q)}><small>{x.c}</small><b>{x.t}</b><span>«{x.q}»</span></button>)}</div>
      </section>

      <section className="sh-sec" id="flow">
        <header className="sh-head rv"><small>روند کار</small><h2>انتخاب، بکش، ذخیره.</h2></header>
        <ol className="sh-steps">{STEPS.map((s, i) => <li key={i} className="rv"><em>۰{i + 1}</em><b>{s.t}</b><p>{s.d}</p></li>)}</ol>
      </section>

      <section className="sh-stats rv">
        <div><b>{TABS.length}</b><span>آزمایشگاه</span></div>
        <div><b>{QUICK.length}</b><span>مثال آماده</span></div>
        <div><b>92</b><span>تست خودکار</span></div>
        <div><b>3D</b><span>در هر آزمایشگاه</span></div>
      </section>

      <section className="sh-end rv">
        <ShaderBG />
        <div className="sh-hero-in">
          <h2>موج را بگیر.</h2>
          <p>اولین سیگنالت را بساز و ببین چه اتفاقی می‌افتد.</p>
          <button className="sh-btn solid" onClick={() => go('signals')}>شروع از سیگنال‌ها ←</button>
        </div>
      </section>

      <footer className="sh-foot">
        <div><b>Signal Lab Pro</b><p>آزمایشگاه تعاملی سیگنال و سیستم.</p></div>
        <div><h4>آزمایشگاه‌ها</h4>{TABS.slice(0, 4).map(t => <button key={t.id} onClick={() => go(t.id)}>{GUIDE[t.id].title}</button>)}</div>
        <div><h4>بیشتر</h4>{TABS.slice(4).map(t => <button key={t.id} onClick={() => go(t.id)}>{GUIDE[t.id].title}</button>)}</div>
        <div><h4>میان‌بُرها</h4><p>Ctrl+K دستیار<br />F حالت تمرکز<br />۱ تا {TABS.length} تب‌ها</p></div>
      </footer>
    </div>
  )
}
