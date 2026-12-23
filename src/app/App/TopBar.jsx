import { useLab } from '../store.js'
import { Icon } from '../../components/ui.jsx'
import Nav, { LinkIcon, FocusIcon } from '../Nav.jsx'
import { shareUrl } from '../share.js'
import { Logo } from './views.jsx'

export default function TopBar({ tab, setTab, theme, solid, focus, setFocus }) {
  return (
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
        <button
          className={`ib${focus ? ' on' : ''}`}
          aria-label="حالت تمرکز"
          aria-pressed={focus}
          title="حالت تمرکز: پنهان کردن توضیحات (F)"
          onClick={() => setFocus(f => !f)}
        >
          <FocusIcon />
        </button>
        <button
          className="ib"
          aria-label="کپی پیوند آزمایش"
          title="کپی پیوند این آزمایش"
          onClick={() => navigator.clipboard.writeText(shareUrl()).then(() => alert('پیوند آزمایش کپی شد'))}
        >
          <LinkIcon />
        </button>
        <button className="ib" aria-label="راهنما" title="راهنما" onClick={() => useLab.getState().setWelcome(true)}>
          <Icon name="help" size={18} />
        </button>
        <button
          className="ib"
          aria-label="تغییر تم"
          onClick={() => useLab.getState().setTheme(theme === 'dark' ? 'light' : 'dark')}
        >
          <Icon name={theme === 'dark' ? 'sun' : 'moon'} />
        </button>
      </div>
    </header>
  )
}
