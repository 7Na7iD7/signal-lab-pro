import { lazy, Suspense, useEffect } from 'react'
import { useLab, TABS } from './store.js'
import { Icon } from '../components/ui.jsx'
import Assistant from './Assistant.jsx'
import Welcome from './Welcome.jsx'
import TabIntro from './TabIntro.jsx'
import Home from './Home.jsx'
import Footer from './Footer.jsx'
import { GUIDE } from './guide.js'
const SignalLab = lazy(() => import('../features/SignalLab.jsx'))
const SystemLab = lazy(() => import('../features/SystemLab.jsx'))
const ConvLab = lazy(() => import('../features/ConvLab.jsx'))
const FourierLab = lazy(() => import('../features/FourierLab.jsx'))
const EpicycleLab = lazy(() => import('../features/EpicycleLab.jsx'))
const CodeLab = lazy(() => import('../features/CodeLab.jsx'))
const FTLab = lazy(() => import('../features/FTLab.jsx'))
const PoleZeroLab = lazy(() => import('../features/PoleZeroLab.jsx'))
import Presenter from './Presenter.jsx'
import { shareUrl, readShared } from './share.js'

const VIEWS = { signals: SignalLab, systems: SystemLab, conv: ConvLab, fourier: FourierLab, epi: EpicycleLab, ft: FTLab, pz: PoleZeroLab, code: CodeLab }
const IDS = new Set(['home', ...TABS.map(t => t.id)])
const SITE = 'آزمایشگاه سیگنال و سیستم'

function Logo() {
  return (
    <svg width="26" height="26" viewBox="0 0 26 26" fill="none" stroke="var(--hi)" strokeWidth="2" strokeLinecap="round">
      <path d="M2 13c3-10 6-10 9 0s6 10 9 0 3-5 4-4" />
      <path d="M2 13h22" stroke="var(--axis)" strokeWidth="1" />
    </svg>
  )
}

function Pager({ tab }) {
  const setTab = useLab(s => s.setTab)
  const i = TABS.findIndex(t => t.id === tab)
  if (i < 0) return null
  const prev = TABS[i - 1]
  const next = TABS[i + 1]
  return (
    <nav className="pager" aria-label="بخش قبلی و بعدی">
      {prev ? (
        <button onClick={() => setTab(prev.id)}>
          <small>→ بخش قبلی</small>
          <b>{prev.label}</b>
        </button>
      ) : (
        <button onClick={() => setTab('home')}>
          <small>→ بازگشت</small>
          <b>صفحه‌ی اصلی</b>
        </button>
      )}
      {next ? (
        <button className="nx" onClick={() => setTab(next.id)}>
          <small>بخش بعدی ←</small>
          <b>{next.label}</b>
        </button>
      ) : (
        <button className="nx" onClick={() => setTab('home')}>
          <small>پایان مسیر ←</small>
          <b>صفحه‌ی اصلی</b>
        </button>
      )}
    </nav>
  )
}

export default function App() {
  const tab = useLab(s => s.tab)
  const theme = useLab(s => s.theme)
  const setTab = useLab(s => s.setTab)
  const View = VIEWS[tab]

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    const m = document.querySelector('meta[name="theme-color"]')
    if (m) m.setAttribute('content', theme === 'dark' ? '#080c13' : '#eaeff5')
  }, [theme])

  useEffect(() => {
    const read = () => {
      const h = location.hash.replace(/^#\/?/, '').split('?')[0]
      const sh = readShared()
      if (sh) useLab.setState(s => Object.fromEntries(Object.entries(sh).map(([k, v]) => [k, { ...s[k], ...v }])))
      if (IDS.has(h)) setTab(h)
    }
    read()
    window.addEventListener('hashchange', read)
    return () => window.removeEventListener('hashchange', read)
  }, [])

  useEffect(() => {
    const want = `#/${tab}`
    if (location.hash !== want) {
      if (location.hash) history.pushState(null, '', want)
      else history.replaceState(null, '', want)
    }
    window.scrollTo(0, 0)
    document.title = tab === 'home' ? `${SITE} · Signal Lab Pro` : `${GUIDE[tab].title} · ${SITE}`
  }, [tab])

  useEffect(() => {
    const onKey = e => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        useLab.getState().openAssistant(true)
        return
      }
      if (useLab.getState().presenting) return
      if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || e.ctrlKey || e.metaKey || e.altKey) return
      if (e.key === '0') {
        setTab('home')
        return
      }
      const t = TABS.find(x => x.key === e.key)
      if (t) setTab(t.id)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <div className="shell">
      <a className="skip" href="#main" onClick={e => (e.preventDefault(), document.getElementById('main').focus())}>
        پرش به محتوا
      </a>
      <header className="top">
        <button className="brand" onClick={() => setTab('home')} aria-label="صفحه‌ی اصلی">
          <div className="logo">
            <Logo />
          </div>
          <div>
            <h1>آزمایشگاه سیگنال و سیستم</h1>
            <p>Signal Lab Pro</p>
          </div>
        </button>
        <nav className="tabs" aria-label="بخش‌ها">
          {TABS.map(t => (
            <button key={t.id} className={`tab ${tab === t.id ? 'on' : ''}`} aria-current={tab === t.id ? 'page' : undefined} title={GUIDE[t.id].tagline} onClick={() => setTab(t.id)}>
              <Icon name={t.id} size={16} />
              <span className="tl">
                <b>{t.label}</b>
                <small>{GUIDE[t.id].short}</small>
              </span>
              <kbd>{t.key}</kbd>
            </button>
          ))}
        </nav>
        <div className="top-r">
          <button className="ask" onClick={() => useLab.getState().openAssistant(true)}>
            <Icon name="search" size={16} />
            <span>دستیار فارسی…</span>
            <kbd>Ctrl K</kbd>
          </button>
          <button className="help" onClick={() => useLab.getState().setPresenting(true)}>▶ شروع ارائه</button>
          <button className="help" onClick={() => navigator.clipboard.writeText(shareUrl()).then(() => alert('پیوند آزمایش کپی شد'))}>پیوند</button>
          <button className="help" onClick={() => window.print()}>PDF</button>
          <button className="help" onClick={() => useLab.getState().setWelcome(true)}>
            <Icon name="help" size={16} />
            راهنما
          </button>
          <button className="ib" aria-label="تغییر تم" onClick={() => useLab.getState().setTheme(theme === 'dark' ? 'light' : 'dark')}>
            <Icon name={theme === 'dark' ? 'sun' : 'moon'} />
          </button>
        </div>
      </header>
      <main className="main" id="main" tabIndex={-1}>
        {tab === 'home' ? (
          <Home key="home" />
        ) : (
          <div key={tab} className="page">
            <TabIntro tab={tab} />
            <Suspense fallback={<p className="ldg">در حال بارگذاری…</p>}>
              <View />
            </Suspense>
            <Pager tab={tab} />
          </div>
        )}
      </main>
      <Footer />
      <nav className="bnav" aria-label="ناوبری">
        <button className={tab === 'home' ? 'on' : ''} onClick={() => setTab('home')}>
          <Icon name="home" size={20} />
          <span>خانه</span>
        </button>
        {TABS.map(t => (
          <button key={t.id} className={tab === t.id ? 'on' : ''} onClick={() => setTab(t.id)}>
            <Icon name={t.id} size={20} />
            <span>{t.label.replace('چرخ‌های فوریه', 'چرخ‌ها').replace('کد Python', 'کد')}</span>
          </button>
        ))}
      </nav>
      <Assistant />
      <Welcome />
      <Presenter />
    </div>
  )
}
