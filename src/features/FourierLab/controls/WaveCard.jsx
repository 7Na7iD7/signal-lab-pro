import { Card, Section, Field } from '../../../components/ui.jsx'
import { WAVES } from '../../../engine/fourier.js'
import { num } from '../../../engine/format.js'

export default function WaveCard({ f, set, w, W }) {
  return (
    <Card title="شکل موج متناوب">
      <div className="chips">
        {WAVES.map(q => (
          <button
            key={q.id}
            className={`chip ${f.wave === q.id ? 'on' : ''}`}
            onClick={() => set({ wave: q.id, params: { d: 0.25 } })}
          >
            {q.name}
          </button>
        ))}
      </div>
      {w.custom && (
        <div className="mt">
          <Section>x(t) در یک دوره 0 ≤ t &lt; T</Section>
          <input
            className={`inp ${W.error ? 'bad' : ''}`}
            value={f.src}
            onChange={e => set({ src: e.target.value })}
            spellCheck={false}
            aria-label="عبارت یک دوره"
          />
          {W.error && <p className="err">{W.error}</p>}
        </div>
      )}
      {!w.fixedT && (
        <Field label="دوره‌ی تناوب T" value={f.T} min={0.25} max={4} step={0.25} onChange={T => set({ T })} />
      )}
      {w.params.map(p => (
        <Field
          key={p.k}
          label={p.label}
          value={f.params[p.k] ?? p.def}
          min={p.min}
          max={p.max}
          step={p.step}
          onChange={v => set({ params: { ...f.params, [p.k]: v } })}
        />
      ))}
      <p className="muted small">
        ω₀ = ۲π/T = <span className="math">{num((2 * Math.PI) / W.T, 3)}</span> rad/s
      </p>
    </Card>
  )
}
