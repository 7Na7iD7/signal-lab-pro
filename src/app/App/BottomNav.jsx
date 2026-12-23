import { TABS } from '../store.js'
import { Icon } from '../../components/ui.jsx'

export default function BottomNav({ tab, setTab }) {
  return (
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
  )
}
