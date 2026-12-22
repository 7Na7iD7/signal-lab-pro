import { useLab } from '../store.js'
import { MAP, QUICK } from './content.js'
import { interpret } from '../../engine/nlu.js'

export default function Chapters() {
  const { setTab, patch, apply } = useLab.getState()
  const open = id => {
    const [tab, mode] = id.split(':')
    if (mode) patch('ft', { mode })
    setTab(tab)
  }
  const run = q => {
    const r = interpret(q)
    if (r.ok) apply(r.patches)
  }
  return (
    <>
      <section className="hm-sec">
        <h2>همراه جزوه</h2>
        <ol className="hm-map">
          {MAP.map(m => (
            <li key={m.n}>
              <span className="num">{m.n}</span>
              <div><h3>{m.t}</h3><small>{m.p}</small></div>
              <div className="chips">
                {m.labs.map(([id, l]) => <button key={id} onClick={() => open(id)}>{l}</button>)}
              </div>
            </li>
          ))}
        </ol>
      </section>
      <section className="hm-sec">
        <h2>یک مثال آماده را اجرا کنید</h2>
        <div className="hm-quick">
          {[...new Set(QUICK.map(x => x.c))].map(c => (
            <div key={c}>
              <h3>{c}</h3>
              {QUICK.filter(x => x.c === c).map(x => <button key={x.q} onClick={() => run(x.q)}>{x.t}</button>)}
            </div>
          ))}
        </div>
      </section>
    </>
  )
}
