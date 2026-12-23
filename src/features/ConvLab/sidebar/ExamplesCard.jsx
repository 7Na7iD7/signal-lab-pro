import { Card, Field, Section } from '../../../components/ui.jsx'
import { defaults } from '../model/scenario.js'

export default function ExamplesCard({ c, set, list, S, dt }) {
  return (
    <Card title="مثال‌ها">
      <div className="chips">
        {list.map(p => (
          <button
            key={p.id}
            className={`chip ${!c.custom && c.preset === p.id ? 'on' : ''}`}
            onClick={() => set({ preset: p.id, params: defaults(p), custom: false })}
          >
            {p.name}
          </button>
        ))}
        <button className={`chip ${c.custom ? 'on' : ''}`} onClick={() => set({ custom: true })}>
          دلخواه
        </button>
      </div>
      {!c.custom && <p className="muted small mt">{S.preset.desc}</p>}
      {!c.custom &&
        S.preset.params.map(p => (
          <Field
            key={p.k}
            label={p.label}
            value={S.params[p.k]}
            min={p.min}
            max={p.max}
            step={p.step}
            onChange={v => set({ params: { ...c.params, [p.k]: v } })}
          />
        ))}
      {c.custom && (
        <div className="mt">
          <Section>{dt ? 'x[n]' : 'x(t)'}</Section>
          <input
            className="inp"
            value={c.cx}
            onChange={e => set({ cx: e.target.value })}
            spellCheck={false}
            aria-label="ورودی"
          />
          <Section>{dt ? 'h[n]' : 'h(t)'}</Section>
          <input
            className="inp"
            value={c.ch}
            onChange={e => set({ ch: e.target.value })}
            spellCheck={false}
            aria-label="پاسخ ضربه"
          />
          {S.error && <p className="err">{S.error}</p>}
        </div>
      )}
    </Card>
  )
}
