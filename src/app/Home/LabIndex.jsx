import { TABS } from '../store.js'
import { GUIDE } from '../guide.js'
import { Icon } from '../../components/ui.jsx'
import { GLYPHS } from './glyphs.js'

export default function LabIndex({ onOpen }) {
  return (
    <section className="hm-sec">
      <h2>آزمایشگاه‌ها</h2>
      <ul className="hm-labs">
        {TABS.map(t => (
          <li key={t.id}>
            <button onClick={() => onOpen(t.id)}>
              <svg viewBox="-2 0 124 40" aria-hidden="true"><path d={GLYPHS[t.id]} /></svg>
              <b><Icon name={t.id} size={18} />{GUIDE[t.id].title}</b>
              <span>{GUIDE[t.id].tagline}</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}
