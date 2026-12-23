import { Card, Badge } from '../../components/ui.jsx'
import { PROP_META } from '../../engine/systems.js'
import { Evidence } from './diagram.jsx'
import { PROP_NOTES } from './propNotes.js'

export default function PropertyCards({ sys, set, res, dt }) {
  return (
    <>
      <Card title="آزمون خواص" sub="یکی را انتخاب کن تا مثال نقض یا تأیید را ببینی">
        <div className="props">
          {PROP_META.map(p => {
            const r = res[p.id]
            return (
              <button
                key={p.id}
                className={`prop ${sys.prop === p.id ? 'sel' : ''}`}
                onClick={() => set({ prop: p.id })}
              >
                <h4>
                  {p.title}
                  <Badge ok={r.ok}>{r.ok ? 'برقرار' : 'نقض'}</Badge>
                </h4>
                <span className="rule">{p.rule}</span>
              </button>
            )
          })}
        </div>
      </Card>

      <Card title={`شاهد عددی · ${PROP_META.find(p => p.id === sys.prop).title}`}>
        <Evidence propId={sys.prop} res={res} dt={dt} />
        <p className="note mt">{PROP_NOTES[sys.prop]?.[res[sys.prop].ok ? 0 : 1]}</p>
      </Card>
    </>
  )
}
