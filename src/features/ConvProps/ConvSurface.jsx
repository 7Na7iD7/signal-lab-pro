import { Card, Chips, Field } from '../../components/ui.jsx'
import AdvPlot from '../../components/AdvPlot.jsx'
import Chart3D from '../../scene3d/Chart3D/Chart3D.jsx'
import { useLab } from '../../app/store.js'
import { FT_SIGS } from '../../engine/ft.js'
import { useConvSurface } from './useConvSurface.js'

export default function ConvSurface() {
  const s = useLab(st => st.cprop),
    patch = useLab(st => st.patch),
    set = o => patch('cprop', o)
  const { sx = 'rect', sh = 'exp', W = 1, t0 = 1 } = s
  const d = useConvSurface(sx, sh, W, t0)
  const items = [
    { kind: 'surf', x: d.taus, y: d.ts, z: d.z },
    { kind: 'line', x: d.taus, y: d.taus.map(() => t0), z: d.cur, color: 'amber' },
    { kind: 'line', x: d.ts.map(() => -3), y: d.ts, z: d.y, color: 'rose' }
  ]
  return (
    <>
      <Card title="سطح سه‌بعدی کانولوشن" sub="خط زرد = برش در t₀ ، منحنی قرمز روی لبه = خروجی y(t) = مساحت هر برش">
        <Chips
          value={sx}
          onChange={v => set({ sx: v })}
          options={FT_SIGS.map(q => ({ value: q.id, label: 'x: ' + q.label }))}
        />
        <Chips
          value={sh}
          onChange={v => set({ sh: v })}
          options={FT_SIGS.map(q => ({ value: q.id, label: 'h: ' + q.label }))}
        />
        <Field label="پهنا W" value={W} min={0.3} max={2.5} step={0.1} onChange={v => set({ W: v })} />
        <Field label="لحظه‌ی t₀" value={t0} min={-3} max={5} step={0.1} onChange={v => set({ t0: v })} />
        <Chart3D items={items} labels={{ x: 'τ', y: 't', z: 'x(τ)h(t−τ)' }} height={440} />
      </Card>
      <Card title="برش در t₀" sub={`y(${t0}) = ∫x(τ)h(t₀−τ)dτ ≈ ${+d.yt0.toFixed(4)}`}>
        <AdvPlot
          xlabel="τ"
          height={220}
          layers={[
            { x: d.taus, y: d.xs, color: 'hi', label: 'x(τ)' },
            { x: d.taus, y: d.hs, color: 'rose', label: 'h(t₀−τ)' },
            { x: d.taus, y: d.cur, color: 'amber', kind: 'area', label: 'حاصل‌ضرب' }
          ]}
          resetKey={sx + sh}
        />
      </Card>
    </>
  )
}
