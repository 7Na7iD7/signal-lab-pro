import { useEffect, useRef, useState } from 'react'
import { TABS } from './store.js'
import { GUIDE } from './guide.js'
import { Icon } from '../components/ui.jsx'

const GROUPS = [
  { id: 'time', label: 'زمان', ids: ['signals', 'conv', 'cprop'] },
  { id: 'freq', label: 'فرکانس', ids: ['fourier', 'ft'] },
  { id: 'sys', label: 'سیستم', ids: ['systems', 'blk', 'phys'] },
  { id: 'code', label: 'کد Python', ids: ['code'] }
]

const Svg = ({ children, size = 18 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {children}
  </svg>
)
export const LinkIcon = () => (
  <Svg>
    <path d="M10 13a5 5 0 0 0 7.07 0l3-3a5 5 0 0 0-7.07-7.07l-1.7 1.7" />
    <path d="M14 11a5 5 0 0 0-7.07 0l-3 3a5 5 0 0 0 7.07 7.07l1.7-1.7" />
  </Svg>
)
export const FocusIcon = () => (
  <Svg>
    <path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3" />
  </Svg>
)

export default function Nav({ tab, setTab }) {
  const [open, setOpen] = useState(null)
  const box = useRef()
  const timer = useRef()
  useEffect(() => {
    const out = e => {
      if (!box.current?.contains(e.target)) setOpen(null)
    }
    const esc = e => e.key === 'Escape' && setOpen(null)
    document.addEventListener('pointerdown', out)
    document.addEventListener('keydown', esc)
    return () => {
      document.removeEventListener('pointerdown', out)
      document.removeEventListener('keydown', esc)
    }
  }, [])
  const pick = id => {
    setOpen(null)
    setTab(id)
  }
  const enter = id => {
    clearTimeout(timer.current)
    if (matchMedia('(hover:hover)').matches) setOpen(id)
  }
  const leave = () => {
    timer.current = setTimeout(() => setOpen(null), 160)
  }
  return (
    <nav className="gnav" ref={box} aria-label="بخش‌ها">
      {GROUPS.map(g => {
        const items = g.ids.map(id => TABS.find(t => t.id === id)).filter(Boolean)
        const single = items.length === 1,
          on = g.ids.includes(tab)
        return (
          <div key={g.id} className="gw" onMouseEnter={() => !single && enter(g.id)} onMouseLeave={leave}>
            <button
              className={`gb${on ? ' on' : ''}`}
              aria-current={on ? 'page' : undefined}
              aria-haspopup={single ? undefined : 'menu'}
              aria-expanded={single ? undefined : open === g.id}
              onClick={() => (single ? pick(items[0].id) : setOpen(open === g.id ? null : g.id))}
            >
              {single && <Icon name={items[0].id} size={15} />}
              {g.label}
              {!single && <i className="gc">▾</i>}
            </button>
            {open === g.id && (
              <div className="gm" role="menu">
                {items.map(t => (
                  <button
                    key={t.id}
                    role="menuitem"
                    className={`gi${tab === t.id ? ' on' : ''}`}
                    onClick={() => pick(t.id)}
                  >
                    <span className="gic">
                      <Icon name={t.id} size={18} />
                    </span>
                    <span className="gt">
                      <b>{t.label}</b>
                      <small>{GUIDE[t.id].tagline}</small>
                    </span>
                    <kbd>{t.key}</kbd>
                  </button>
                ))}
              </div>
            )}
          </div>
        )
      })}
    </nav>
  )
}
