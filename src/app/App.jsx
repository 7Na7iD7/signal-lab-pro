import { useEffect } from 'react'
import { useLab, TABS } from './store.js'
import { Icon } from '../components/ui.jsx'
import Assistant from './Assistant.jsx'
import Welcome from './Welcome.jsx'
import TabIntro from './TabIntro.jsx'
import { GUIDE } from './guide.js'
import SignalLab from '../features/SignalLab.jsx'
import SystemLab from '../features/SystemLab.jsx'
import ConvLab from '../features/ConvLab.jsx'
import FourierLab from '../features/FourierLab.jsx'
import EpicycleLab from '../features/EpicycleLab.jsx'
import CodeLab from '../features/CodeLab.jsx'

const VIEWS = { signals: SignalLab, systems: SystemLab, conv: ConvLab, fourier: FourierLab, epi: EpicycleLab, code: CodeLab }

function Logo() {
  return (
    <svg width="26" height="26" viewBox="0 0 26 26" fill="none" stroke="var(--hi)" strokeWidth="2" strokeLinecap="round">
      <path d="M2 13c3-10 6-10 9 0s6 10 9 0 3-5 4-4" />
      <path d="M2 13h22" stroke="var(--axis)" strokeWidth="1" />
    </svg>
  )
}

export default function App() {
  const tab = useLab(s => s.tab)
  const theme = useLab(s => s.theme)
  const setTab = useLab(s => s.setTab)
  const View = VIEWS[tab]

  useEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])

  useEffect(() => {
    const onKey = e => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        useLab.getState().openAssistant(true)
        return
      }
      if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || e.ctrlKey || e.metaKey || e.altKey) return
      const t = TABS.find(x => x.key === e.key)
      if (t) setTab(t.id)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <div className="shell">
      <header className="top">
        <div className="brand">
          <div className="logo">
            <Logo />
          </div>
          <div>
            <h1>آزمایشگاه سیگنال و سیستم</h1>
            <p>Signal Lab Pro</p>
          </div>
        </div>
        <nav className="tabs" aria-label="بخش‌ها">
          {TABS.map(t => (
            <button key={t.id} className={`tab ${tab === t.id ? 'on' : ''}`} title={GUIDE[t.id].tagline} onClick={() => setTab(t.id)}>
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
          <button className="help" onClick={() => useLab.getState().setWelcome(true)}>
            <Icon name="help" size={16} />
            راهنما
          </button>
          <button className="ib" aria-label="تغییر تم" onClick={() => useLab.getState().setTheme(theme === 'dark' ? 'light' : 'dark')}>
            <Icon name={theme === 'dark' ? 'sun' : 'moon'} />
          </button>
        </div>
      </header>
      <main className="main">
        <TabIntro tab={tab} />
        <View key={tab} />
      </main>
      <Assistant />
      <Welcome />
    </div>
  )
}
