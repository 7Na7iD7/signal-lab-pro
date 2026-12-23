import { Field, Toggle } from '../../../components/ui.jsx'

export default function StandardFields({ sig, set, dt, base, params }) {
  return (
    <>
      <Field label="دامنه A" value={sig.A} min={-3} max={3} step={0.25} onChange={A => set({ A })} />
      <Field
        label={dt ? 'تأخیر n₀ (مثبت = تأخیر)' : 'تأخیر t₀ (مثبت = تأخیر)'}
        value={dt ? Math.round(sig.t0) : sig.t0}
        min={-6}
        max={6}
        step={dt ? 1 : 0.25}
        onChange={t0 => set({ t0 })}
      />
      <Field
        label="مقیاس زمان |σ|"
        value={sig.scale}
        min={0.25}
        max={4}
        step={0.25}
        onChange={scale => set({ scale })}
      />
      <Toggle checked={sig.flip} onChange={flip => set({ flip })}>
        وارونگی زمان ( t ← −t )
      </Toggle>
      {base.params.map(p => (
        <Field
          key={p.k}
          label={p.label}
          value={params[p.k]}
          min={p.min}
          max={p.max}
          step={p.step}
          onChange={v => set({ params: { ...sig.params, [p.k]: v } })}
        />
      ))}
    </>
  )
}
