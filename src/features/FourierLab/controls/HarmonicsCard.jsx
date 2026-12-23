import { Card, Field, Toggle } from '../../../components/ui.jsx'
import { fa } from '../../../engine/format.js'

export default function HarmonicsCard({ f, set }) {
  return (
    <Card title="تعداد هارمونیک‌ها">
      <Field
        label="N  (k از −N تا N)"
        value={f.N}
        min={0}
        max={60}
        step={1}
        onChange={N => set({ N, sweep: false })}
        fmt={v => fa(v)}
      />
      <Toggle checked={f.sweep} onChange={sweep => set({ sweep })}>
        افزایش خودکار N
      </Toggle>
    </Card>
  )
}
