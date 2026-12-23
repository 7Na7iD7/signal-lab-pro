import { Chips, Field } from '../../../components/ui.jsx'
import { FT_SIGS } from '../../../engine/ft.js'

export default function SignalPicker({ sig, W, set }) {
  return (
    <>
      <Chips
        value={sig}
        onChange={v => set({ sig: v })}
        options={FT_SIGS.map(s => ({ value: s.id, label: s.label }))}
      />
      <Field label="پهنا W" value={W} min={0.2} max={3} step={0.1} onChange={v => set({ W: v })} />
    </>
  )
}
