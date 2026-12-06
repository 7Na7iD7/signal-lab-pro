import { useLab, TABS } from './store.js'
import { GUIDE } from './guide.js'
import { Icon } from '../components/ui.jsx'
import HeroCanvas from './HeroCanvas.jsx'
import { interpret } from '../engine/nlu.js'

const QUICK = [
  { q: 'موج مربعی با ۱۵ هارمونیک', t: 'گیبس را ببین' },
  { q: 'کانولوشن مثال ۲ جزوه', t: 'کانولوشن قدم‌به‌قدم' },
  { q: 'قلب بکش با ۴۰ دایره', t: 'قلب با چرخ‌های فوریه' },
  { q: 'سیستم y = 2*x(t-1) + 1 را بررسی کن', t: 'خطی هست؟' }
]

const FEATURES = [
  { icon: 'search', title: 'دستیار فارسی', text: 'به زبان ساده بنویس «موج مربعی با ۱۵ هارمونیک» و همان لحظه ساخته می‌شود. با Ctrl+K باز می‌شود.' },
  { icon: 'signals', title: 'نمودار حرفه‌ای', text: 'نشانه‌گذاری و اندازه‌گیری مساحت و شیب، آمار، زوم، خروجی PNG و CSV روی همه‌ی نمودارها.' },
  { icon: 'epi', title: 'سه‌بعدی واقعی', text: 'صحنه‌های سه‌بعدی تعاملی: کانولوشن، مارپیچ فوریه و سطح‌ها با طیف رنگ، خطوط تراز و برش.' },
  { icon: 'code', title: 'کد Python', text: 'numpy، scipy و matplotlib داخل مرورگر، بدون نصب. با ماژول lab نمودار دوبعدی و سه‌بعدی می‌کشی.' }
]

export default function Home() {
  const setTab = useLab(s => s.setTab)

  const go = id => setTab(id)

  const quick = q => {
    const r = interpret(q)
    if (r.ok) useLab.getState().apply(r.patches)
  }

  return (
    <div className="home">
      <section className="hero">
        <div className="hero-t">
          <span className="eyebrow">
            <i />
            درس سیگنال و سیستم · کاملاً تعاملی
          </span>
          <h1>سیگنال و سیستم را ببین، نه فقط حل کن.</h1>
          <p>
            شش آزمایشگاه که مفاهیم جزوه را زنده می‌کنند: سیگنال‌ها، خواص سیستم، کانولوشن، سری فوریه، چرخ‌های فوریه و یک محیط کدنویسی Python. هر چیزی را تغییر بده و نتیجه را همان لحظه ببین.
          </p>
          <div className="hero-cta">
            <button className="btn primary lg" onClick={() => go('signals')}>
              شروع یادگیری
            </button>
            <button className="btn lg" onClick={() => go('code')}>
              <Icon name="code" size={16} />
              کد Python
            </button>
          </div>
          <ul className="hero-stats">
            <li>
              <b>۶</b>
              <span>آزمایشگاه</span>
            </li>
            <li>
              <b>3D</b>
              <span>تعاملی</span>
            </li>
            <li>
              <b>Py</b>
              <span>در مرورگر</span>
            </li>
            <li>
              <b>فا</b>
              <span>دستیار فارسی</span>
            </li>
          </ul>
        </div>
        <div className="hero-v">
          <HeroCanvas />
          <span className="hero-cap lt">x(t) = Σ (4/πk) sin(kω₀t)</span>
        </div>
      </section>

      <section className="hsec">
        <header className="hh">
          <h2>آزمایشگاه‌ها</h2>
          <p>هر کارت یک بخش درس است. از هر جا شروع کنی مشکلی نیست؛ ترتیب پیشنهادی همان شماره‌هاست.</p>
        </header>
        <div className="hcards">
          {TABS.map(t => {
            const g = GUIDE[t.id]
            return (
              <button key={t.id} className="hcard" onClick={() => go(t.id)}>
                <span className="hic">
                  <Icon name={t.id} size={26} />
                </span>
                <small>
                  {g.chapter} · کلید {t.key}
                </small>
                <b>{g.title}</b>
                <p>{g.tagline}</p>
                <em>ورود ←</em>
              </button>
            )
          })}
        </div>
      </section>

      <section className="hsec">
        <header className="hh">
          <h2>یک امتحان سریع</h2>
          <p>یکی را بزن؛ مستقیم به بخش مربوط می‌روی و تنظیمات خودکار چیده می‌شود.</p>
        </header>
        <div className="hquick">
          {QUICK.map(x => (
            <button key={x.q} className="hq" onClick={() => quick(x.q)}>
              <b>{x.t}</b>
              <span>«{x.q}»</span>
            </button>
          ))}
        </div>
      </section>

      <section className="hsec">
        <header className="hh">
          <h2>چه چیزی این را متفاوت می‌کند؟</h2>
        </header>
        <div className="hfeat">
          {FEATURES.map(f => (
            <div key={f.title} className="hf">
              <span className="hic sm">
                <Icon name={f.icon} size={20} />
              </span>
              <b>{f.title}</b>
              <p>{f.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="hsec">
        <header className="hh">
          <h2>مسیر پیشنهادی یادگیری</h2>
        </header>
        <ol className="hpath">
          {TABS.map((t, i) => (
            <li key={t.id}>
              <button onClick={() => go(t.id)}>
                <i>{i + 1}</i>
                <b>{GUIDE[t.id].title}</b>
                <span>{GUIDE[t.id].short}</span>
              </button>
            </li>
          ))}
        </ol>
      </section>

      <section className="hcta">
        <h2>آماده‌ای؟</h2>
        <p>اولین سیگنالت را بساز و ببین چه اتفاقی می‌افتد.</p>
        <button className="btn primary lg" onClick={() => go('signals')}>
          شروع از سیگنال‌ها
        </button>
      </section>
    </div>
  )
}
