import { useLab } from '../store.js'
import { MAP } from './content.js'
import { Icon } from '../../components/ui.jsx'
import Reveal, { Head } from './Reveal.jsx'

const COLORS = ['var(--amber)', 'var(--green)', 'var(--hi)', 'var(--violet)', 'var(--brand)']

export default function Chapters() {
  const open = id => {
    const [tab, mode] = id.split(':')
    if (mode) useLab.getState().patch('ft', { mode })
    useLab.getState().setTab(tab)
  }
  return (
    <section className="x-sec">
      <div className="x-wrap">
        <Head
          eyebrow="همراه جزوه"
          title="از اولین سیگنال تا نمونه‌برداری."
          text="هر فصل جزوه به آزمایشگاه خودش وصل است."
        />
        <ol className="x-journey">
          {MAP.map((m, i) => (
            <Reveal as="li" key={m.n} delay={i * 0.12} style={{ '--c': COLORS[i], '--d': `${i * 0.12}s` }}>
              <span className="x-node">
                <Icon name={m.labs[0][0].split(':')[0]} size={22} />
              </span>
              <b>{m.t}</b>
              <small>
                فصل {m.n} · {m.p}
              </small>
              <div>
                {m.labs.map(([id, l]) => (
                  <button key={id} onClick={() => open(id)}>
                    {l}
                  </button>
                ))}
              </div>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  )
}
