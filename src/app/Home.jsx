import { useEffect, useState } from 'react'
import { useLab, TABS } from './store.js'
import { GUIDE } from './guide.js'
import { Icon } from '../components/ui.jsx'
import { interpret } from '../engine/nlu.js'
import ShaderBG from './ShaderBG.jsx'
import MiniPreview from './MiniPreview.jsx'

const CAT = { signals: 'زمان', systems: 'سیستم', conv: 'زمان', fourier: 'فرکانس', epi: 'فرکانس', ft: 'فرکانس', pz: 'سیستم', blk: 'سیستم', code: 'کد' }
const FILTERS = ['همه', 'زمان', 'فرکانس', 'سیستم', 'کد']
const MARQUEE = ['سری فوریه', 'کانولوشن', 'پدیده‌ی گیبس', 'نایکوئیست', 'قطب و صفر', 'مدولاسیون AM', 'پاسخ پله', 'Bode', 'Python', 'WebGL', 'Three.js', 'KaTeX']
const QUICK = [
  { q: 'موج مربعی با ۱۵ هارمونیک', t: 'گیبس را ببین' },
  { q: 'کانولوشن مثال ۲ جزوه', t: 'کانولوشن قدم‌به‌قدم' },
  { q: 'قلب بکش با ۴۰ دایره', t: 'قلب با چرخ‌های فوریه' },
  { q: 'سیستم y = 2*x(t-1) + 1 را بررسی کن', t: 'خطی هست؟' }
]
const STEPS = [
  { t: 'یک آزمایش را انتخاب کن', d: 'از کتابخانه، بخشی از درس را باز کن: سیگنال، کانولوشن، فوریه، نمونه‌برداری یا قطب و صفر.' },
  { t: 'بکش و ببین', d: 'هر پارامتر را تغییر بده؛ نمودار، طیف و پاسخ‌ها همان لحظه و با شاخص‌های خودکار عوض می‌شوند.' },
  { t: 'بفرست یا ذخیره کن', d: 'پیوند تنظیمات را برای دیگران بفرست و نمودارها را به‌صورت PNG یا CSV ذخیره کن.' }
]

function Card({ t, onGo }) {
  const [hot, setHot] = useState(false)
  const g = GUIDE[t.id]
  return (
    <button className="sh-card rv" onClick={() => onGo(t.id)} onPointerEnter={() => setHot(true)} onPointerLeave={() => setHot(false)} onFocus={() => setHot(true)} onBlur={() => setHot(false)}>
      <MiniPreview id={t.id} hot={hot} />
      <span className="sh-tag">{CAT[t.id]}</span>
      <span className="sh-key">{t.key}</span>
      <b>{g.title}</b>
      <p>{g.tagline}</p>
      <small><Icon name={t.id} size={14} /> {g.chapter}</small>
    </button>
  )
}

export default function Home() {
  const setTab = useLab(s => s.setTab)
  const [f, setF] = useState('همه')
  const go = id => setTab(id)
  const quick = q => { const r = interpret(q); if (r.ok) useLab.getState().apply(r.patches) }

  useEffect(() => {
    const els = document.querySelectorAll('.rv')
    const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && (e.target.classList.add('in'), io.unobserve(e.target))), { threshold: 0.12 })
    els.forEach(e => io.observe(e))
    return () => io.disconnect()
  }, [f])

  const list = TABS.filter(t => f === 'همه' || CAT[t.id] === f)
  return (
    <div className="home sh">
      <section className="sh-hero">
        <ShaderBG />
        <div className="sh-hero-in">
          <span className="sh-pill">درس سیگنال و سیستم · تعاملی · آفلاین</span>
          <h1>سیگنال‌ها را ببین،<br />مثل موج که حرکت می‌کند.</h1>
          <p>کتابخانه‌ای از آزمایشگاه‌های زنده: بکش، تغییر بده و همان لحظه طیف، پاسخ فرکانسی و پاسخ پله را ببین.</p>
          <div className="sh-cta">
            <button className="sh-btn solid" onClick={() => go('signals')}>شروع یادگیری ←</button>
            <button className="sh-btn" onClick={() => go('code')}>کد Python</button>
          </div>
          <small className="sh-proof">{TABS.length} آزمایشگاه · Bode و پله با شاخص خودکار</small>
        </div>
      </section>

      <div className="sh-marq" dir="ltr" aria-hidden="true">
        <div>{[...MARQUEE, ...MARQUEE].map((m, i) => <span key={i}>{m}<i>✦</i></span>)}</div>
      </div>

      <section className="sh-sec" id="library">
        <header className="sh-head rv">
          <small>{TABS.length} آزمایشگاه در کتابخانه</small>
          <h2>کتابخانه، یک‌جا</h2>
          <p>روی هر کارت ببر تا پیش‌نمایش زنده‌اش را ببینی.</p>
        </header>
        <div className="sh-filters rv" role="tablist">
          {FILTERS.map(x => <button key={x} role="tab" aria-selected={f === x} className={f === x ? 'on' : ''} onClick={() => setF(x)}>{x}</button>)}
        </div>
        <div className="sh-grid">{list.map(t => <Card key={t.id} t={t} onGo={go} />)}</div>
      </section>

      <section className="sh-sec">
        <header className="sh-head rv"><small>یک تکه در هر بار</small><h2>امتحان سریع</h2><p>یکی را بزن؛ تنظیمات خودکار چیده می‌شود.</p></header>
        <div className="sh-quick">{QUICK.map(x => <button key={x.q} className="rv" onClick={() => quick(x.q)}><b>{x.t}</b><span>«{x.q}»</span></button>)}</div>
      </section>

      <section className="sh-sec">
        <header className="sh-head rv"><small>روند کار</small><h2>انتخاب، بکش، ذخیره.</h2></header>
        <ol className="sh-steps">{STEPS.map((s, i) => <li key={i} className="rv"><em>۰{i + 1}</em><b>{s.t}</b><p>{s.d}</p></li>)}</ol>
      </section>

      <section className="sh-stats rv">
        <div><b>{TABS.length}</b><span>آزمایشگاه</span></div>
        <div><b>CSV</b><span>خروجی نمودار</span></div>
        <div><b>68</b><span>تست خودکار</span></div>
        <div><b>PWA</b><span>آفلاین</span></div>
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
        <div><h4>میان‌بُرها</h4><p>Ctrl+K دستیار<br />۱ تا {TABS.length} تب‌ها</p></div>
      </footer>
    </div>
  )
}
