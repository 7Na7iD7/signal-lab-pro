import { useEffect } from 'react'
import { useLab, TABS } from './store.js'
import { GUIDE } from './guide.js'
import { Icon } from '../components/ui.jsx'

export const WELCOME_KEY = 'signal-lab-welcomed'

export default function Welcome() {
  const open = useLab(s => s.welcomeOpen)
  const setWelcome = useLab(s => s.setWelcome)
  const setTab = useLab(s => s.setTab)

  const close = () => {
    try {
      localStorage.setItem(WELCOME_KEY, '1')
    } catch {
      return
    }
    setWelcome(false)
  }

  useEffect(() => {
    if (!open) return
    const onKey = e => {
      if (e.key === 'Escape') close()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  if (!open) return null

  const go = id => {
    setTab(id)
    close()
  }

  return (
    <div className="modal welcome" onMouseDown={e => e.target === e.currentTarget && close()}>
      <div className="wdlg" role="dialog" aria-label="خوش آمدی">
        <button className="ib wx" aria-label="بستن" onClick={close}>
          <Icon name="close" size={16} />
        </button>
        <header>
          <h2>به آزمایشگاه سیگنال و سیستم خوش آمدی</h2>
          <p>
            درس سیگنال و سیستم را اینجا ببین، دست بزن و امتحان کن. هر بخش یک مفهوم اصلی درس است؛ از هر جا شروع کنی مشکلی
            نیست.
          </p>
        </header>
        <div className="wgrid">
          {TABS.map(t => {
            const g = GUIDE[t.id]
            return (
              <button key={t.id} className="wcard" onClick={() => go(t.id)}>
                <span className="wic">
                  <Icon name={t.id} size={24} />
                </span>
                <small>{g.chapter}</small>
                <b>{g.title}</b>
                <p>{g.tagline}</p>
                <kbd>{t.key}</kbd>
              </button>
            )
          })}
        </div>
        <footer>
          <span>
            <kbd>Ctrl K</kbd> دستیار فارسی: به زبان ساده بگو چه می‌خواهی
          </span>
          <span>
            <kbd>1</kbd>–<kbd>6</kbd> رفتن بین بخش‌ها
          </span>
          <button className="btn primary" onClick={() => go('signals')}>
            شروع از سیگنال‌ها
          </button>
        </footer>
      </div>
    </div>
  )
}
