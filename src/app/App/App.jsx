import { Suspense, useEffect, useState } from 'react'
import { useLab, TABS } from '../store.js'
import { Icon } from '../../components/ui.jsx'
import Assistant from '../Assistant.jsx'
import Welcome from '../Welcome.jsx'
import TabIntro from '../TabIntro.jsx'
import Home from '../Home.jsx'
import Footer from '../Footer.jsx'
import Nav, { LinkIcon, FocusIcon } from '../Nav.jsx'
import { GUIDE } from '../guide.js'
import { shareUrl, readShared } from '../share.js'
import { VIEWS, IDS, SITE, Logo, Pager } from './views.jsx'

export default function App() {
  const [focus, setFocus] = useState(false)
  useEffect(() => {
    const k = e => {
      if (e.ctrlKey || e.metaKey || e.altKey || !/^[fF]$/.test(e.key) || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || e.target.isContentEditable) return
      setFocus(f => !f)
    }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [])
  const tab = useLab(s => s.tab)
  const theme = useLab(s => s.theme)
  const setTab = useLab(s => s.setTab)
  const View = VIEWS[tab]
  const [solid, setSolid] = useState(false)
  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    const m = document.querySelector('meta[name="theme-color"]')
    if (m) m.setAttribute('content', theme === 'dark' ? '#07090c' : '#f2f4f5')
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
      <header className={`top${solid ? ' solid' : ''}`}>
        <button className="brand" onClick={() => setTab('home')} aria-label="صفحه‌ی اصلی">
          <div className="logo">
            <Logo />
          </div>
          <div>
            <h1>آزمایشگاه سیگنال و سیستم</h1>
            <p>Signal Lab Pro</p>
          </div>
        </button>
        <Nav tab={tab} setTab={setTab} />
        <div className="top-r">
          <button className="ask" onClick={() => useLab.getState().openAssistant(true)}>
            <Icon name="search" size={16} />
            <span>دستیار فارسی…</span>
            <kbd>Ctrl K</kbd>
          </button>
          <button className={`ib${focus ? ' on' : ''}`} aria-label="حالت تمرکز" aria-pressed={focus} title="حالت تمرکز: پنهان کردن توضیحات (F)" onClick={() => setFocus(f => !f)}><FocusIcon /></button>
          <button className="ib" aria-label="کپی پیوند آزمایش" title="کپی پیوند این آزمایش" onClick={() => navigator.clipboard.writeText(shareUrl()).then(() => alert('پیوند آزمایش کپی شد'))}><LinkIcon /></button>
          <button className="ib" aria-label="راهنما" title="راهنما" onClick={() => useLab.getState().setWelcome(true)}><Icon name="help" size={18} /></button>
          <button className="ib" aria-label="تغییر تم" onClick={() => useLab.getState().setTheme(theme === 'dark' ? 'light' : 'dark')}>
            <Icon name={theme === 'dark' ? 'sun' : 'moon'} />
          </button>
        </div>
      </header>
      <main className="main" id="main" tabIndex={-1}>
        {tab === 'home' ? (
          <Home key="home" />
        ) : (
          <div key={tab} className={`page${focus ? ' focus' : ''}`}>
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
            <span>{t.label.replace('کد Python', 'کد')}</span>
          </button>
        ))}
      </nav>
      <Assistant />
      <Welcome />
    </div>
  )
}
