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
        <table className="hm-map">
          <tbody>
            {MAP.map(m => (
              <tr key={m.n}>
                <th scope="row">{m.t}<small>{m.p}</small></th>
                <td>{m.labs.map(([id, l]) => <button key={id} onClick={() => open(id)}>{l}</button>)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      <section className="hm-sec">
        <h2>یک مثال آماده را اجرا کنید</h2>
        <div className="hm-quick">
          {QUICK.map(x => <button key={x.q} onClick={() => run(x.q)}>{x.t}</button>)}
        </div>
      </section>
    </>
  )
}
