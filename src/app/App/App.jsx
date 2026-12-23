import { Suspense } from 'react'
import { useLab } from '../store.js'
import Assistant from '../Assistant.jsx'
import Welcome from '../Welcome.jsx'
import TabIntro from '../TabIntro.jsx'
import Home from '../Home/Home.jsx'
import Footer from '../Footer.jsx'
import { VIEWS, Pager } from './views.jsx'
import TopBar from './TopBar.jsx'
import BottomNav from './BottomNav.jsx'
import { useFocusMode } from './hooks/useFocusMode.js'
import { useScrolled } from './hooks/useScrolled.js'
import { useThemeAttribute } from './hooks/useThemeAttribute.js'
import { useHashRoute } from './hooks/useHashRoute.js'
import { useShortcuts } from './hooks/useShortcuts.js'

export default function App() {
  const [focus, setFocus] = useFocusMode()
  const tab = useLab(s => s.tab)
  const theme = useLab(s => s.theme)
  const setTab = useLab(s => s.setTab)
  const View = VIEWS[tab]
  const solid = useScrolled()
  useThemeAttribute(theme)
  useHashRoute(tab, setTab)
  useShortcuts(setTab)

  return (
    <div className="shell">
      <a className="skip" href="#main" onClick={e => (e.preventDefault(), document.getElementById('main').focus())}>
        پرش به محتوا
      </a>
      <TopBar tab={tab} setTab={setTab} theme={theme} solid={solid} focus={focus} setFocus={setFocus} />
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
      <BottomNav tab={tab} setTab={setTab} />
      <Assistant />
      <Welcome />
    </div>
  )
}
