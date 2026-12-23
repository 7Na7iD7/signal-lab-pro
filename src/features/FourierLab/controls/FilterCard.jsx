import { Card, Chips, Field } from '../../../components/ui.jsx'
import { FILTERS } from '../../../engine/fourier.js'

export default function FilterCard({ f, set, filt, fp }) {
  return (
    <Card title="عبور از سیستم LTI" sub="eᵏ → H(jω)·eᵏ">
      <Chips
        value={f.filter}
        onChange={filter => set({ filter, fparams: {} })}
        options={FILTERS.map(q => ({ value: q.id, label: q.name }))}
      />
      {filt.params.map(p => (
        <Field
          key={p.k}
          label={p.label}
          value={fp[p.k]}
          min={p.min}
          max={p.max}
          step={p.step}
          onChange={v => set({ fparams: { ...f.fparams, [p.k]: v } })}
        />
      ))}
    </Card>
  )
}
