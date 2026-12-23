import { useMemo } from 'react'
import { useLab } from '../../app/store.js'
import { Card, Seg, Chips, Field } from '../../components/ui.jsx'
import AdvPlot from '../../components/AdvPlot.jsx'
import Chart3D from '../../scene3d/Chart3D/Chart3D.jsx'
import BlockGraph from '../../components/BlockGraph.jsx'
import Tex from '../../components/Tex.jsx'
import { MODELS, INPUTS, sweepResponse } from '../../engine/phys.js'
import { buildGraph } from '../../engine/blockgraph.js'
import Schematic from './Schematic.jsx'

export default function PhysLab() {
  const s = useLab(st => st.phys),
    patch = useLab(st => st.patch)
  const set = o => patch('phys', o),
    M = MODELS[s.model]
  const r = useMemo(() => sweepResponse(s.model, s.input, s), [s])
  const graph = useMemo(() => buildGraph('single', [M.expr(r.a0)], false), [s.model, r.a0])
  const items = useMemo(
    () => [
      { kind: 'surf', x: r.ts, y: r.vals, z: r.z },
      { kind: 'line', x: r.ts, y: r.ts.map(() => r.a0), z: r.cur, color: 'amber' }
    ],
    [r]
  )
  const rc = s.model === 'integ' || s.model === 'diff'
  return (
    <div className="pzgrid">
      <Card title="سیستم فیزیکی" sub="مثال‌های صفحه‌های ۷ و ۸ جزوه">
        <Seg
          value={s.model}
          onChange={v => set({ model: v })}
          options={Object.entries(MODELS).map(([value, m]) => ({ value, label: m.name }))}
        />
        <Chips
          value={s.input}
          onChange={v => set({ input: v })}
          options={INPUTS.map(i => ({ value: i.id, label: i.label }))}
        />
        {rc && (
          <>
            <Field label="R (kΩ)" value={s.R} min={0.5} max={10} step={0.1} onChange={v => set({ R: v })} />
            <Field label="C (mF)" value={s.C} min={0.1} max={2} step={0.05} onChange={v => set({ C: v })} />
          </>
        )}
        {s.model === 'res' && (
          <Field label="R (kΩ)" value={s.R} min={0.5} max={10} step={0.1} onChange={v => set({ R: v })} />
        )}
        {s.model === 'spring' && (
          <Field label="k (N/m)" value={s.k} min={1} max={20} step={0.5} onChange={v => set({ k: v })} />
        )}
        <Tex>{M.tex}</Tex>
        <p className="note">
          {M.unit} = {+r.a0.toFixed(3)}
          {s.model === 'diff' && s.input !== 'sine' && s.input !== 'tri' && s.input !== 'ramp'
            ? ' · مشتق ورودی ناپیوسته ضربه است؛ خروجی برش خورده نمایش داده می‌شود.'
            : ''}
        </p>
        <div className="bl-sc">
          <Schematic model={s.model} />
        </div>
      </Card>
      <div className="pzr">
        <Card title="نمودار بلوکی معادل">
          <div className="bl-sc">{graph && <BlockGraph g={graph} />}</div>
        </Card>
        <Card title="سطح سه‌بعدی پاسخ" sub="محور عمق = پارامتر سیستم · خط زرد = مقدار فعلی">
          <Chart3D items={items} labels={{ x: 't (s)', y: M.unit.split(' ')[0], z: 'y' }} height={400} />
        </Card>
        <Card title="ورودی و خروجی">
          <AdvPlot
            xlabel="t (s)"
            height={220}
            layers={[
              { x: r.ts, y: r.xs, color: 'hi', label: 'x(t)' },
              { x: r.ts, y: r.cur, color: 'amber', kind: 'area', label: 'y(t)' }
            ]}
            resetKey={s.model + s.input}
          />
        </Card>
      </div>
    </div>
  )
}
