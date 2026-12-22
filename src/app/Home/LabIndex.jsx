import { TABS } from '../store.js'
import { GUIDE } from '../guide.js'
import { Icon } from '../../components/ui.jsx'

export default function LabIndex({ onOpen }) {
  return (
    <section className="hm-sec">
      <h2>آزمایشگاه‌ها</h2>
      <ul className="hm-labs">
        {TABS.map(t => (
          <li key={t.id}>
            <button onClick={() => onOpen(t.id)}>
              <Icon name={t.id} size={22} />
              <b>{GUIDE[t.id].title}</b>
              <span>{GUIDE[t.id].tagline}</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}
