import { useMemo } from 'react'
import { useLab } from '../app/store.js'
import { Card, Seg, Chips, Field } from '../components/ui.jsx'
import AdvPlot from '../components/AdvPlot.jsx'
import Chart3D from '../scene3d/Chart3D.jsx'
import BlockGraph from '../components/BlockGraph.jsx'
import Tex from '../components/Tex.jsx'
import { MODELS, INPUTS, sweepResponse } from '../engine/phys.js'
import { buildGraph } from '../engine/blockgraph.js'

const Res = ({ x, y }) => <path className="bl-w" d={`M${x} ${y}h6l4-9 8 18 8-18 8 18 4-9h6`} />
const Cap = ({ x, y }) => <path className="bl-w" d={`M${x} ${y}h18M${x + 18} ${y - 12}v24M${x + 26} ${y - 12}v24M${x + 26} ${y}h18`} />

function Schem({ model }) {
  if (model === 'integ' || model === 'diff') {
    const I = model === 'integ'
    return (
      <svg viewBox="0 0 360 150" dir="ltr"><path className="bl-w" d="M20 80H56M100 80H150V70H165M165 100H150V122M225 85H300M240 85V28H140V80M140 28" />
        {I ? <Res x={56} y={80} /> : <Cap x={56} y={80} />}
        <rect x="145" y="22" width="100" height="12" fill="var(--s1)" stroke="none" />{I ? <Cap x={163} y={28} /> : <Res x={163} y={28} />}
        <polygon className="bl-b" points="165,52 165,118 228,85" />
        <path className="bl-w" d="M138 122h24M144 128h12M149 134h2" />
        <text className="bl-s" x="6" y="70">x(t)</text><text className="bl-s" x="306" y="76">y(t)</text>
        <text className="bl-s" x="62" y="62">{I ? 'R' : 'C'}</text><text className="bl-s" x="176" y="16">{I ? 'C' : 'R'}</text>
        <text className="bl-s" x="170" y="80">−</text><text className="bl-s" x="170" y="106">+</text></svg>
    )
  }
  if (model === 'res') return (
    <svg viewBox="0 0 360 150" dir="ltr"><circle className="bl-b" cx="60" cy="80" r="16" /><text className="bl-s" x="55" y="84">±</text>
      <path className="bl-w" d="M60 64V30H110M154 30H300V130H60V96" /><Res x={110} y={30} />
      <path className="bl-w" d="M200 24l14 6-14 6" /><text className="bl-s" x="216" y="26">I</text><text className="bl-s" x="14" y="84">V</text><text className="bl-s" x="120" y="16">R</text></svg>
  )
  return (
    <svg viewBox="0 0 360 150" dir="ltr"><path className="bl-w" d="M30 40V120" />
      <path className="bl-w" d="M30 80h30l8-16 16 32 16-32 16 32 16-32 16 32 8-16h20" /><rect className="bl-b" x="214" y="56" width="60" height="48" rx="6" />
      <path className="bl-w" d="M274 80h50l-10-6m10 6l-10 6" /><text className="bl-s" x="236" y="84">m</text><text className="bl-s" x="330" y="76">F</text><text className="bl-s" x="120" y="54">k</text></svg>
  )
}

export default function PhysLab() {
  const s = useLab(st => st.phys), patch = useLab(st => st.patch)
  const set = o => patch('phys', o), M = MODELS[s.model]
  const r = useMemo(() => sweepResponse(s.model, s.input, s), [s])
  const graph = useMemo(() => buildGraph('single', [M.expr(r.a0)], false), [s.model, r.a0])
  const items = useMemo(() => [{ kind: 'surf', x: r.ts, y: r.vals, z: r.z }, { kind: 'line', x: r.ts, y: r.ts.map(() => r.a0), z: r.cur, color: 'amber' }], [r])
  const rc = s.model === 'integ' || s.model === 'diff'
  return (
    <div className="pzgrid">
      <Card title="سیستم فیزیکی" sub="مثال‌های صفحه‌های ۷ و ۸ جزوه">
        <Seg value={s.model} onChange={v => set({ model: v })} options={Object.entries(MODELS).map(([value, m]) => ({ value, label: m.name }))} />
        <Chips value={s.input} onChange={v => set({ input: v })} options={INPUTS.map(i => ({ value: i.id, label: i.label }))} />
        {rc && <><Field label="R (kΩ)" value={s.R} min={0.5} max={10} step={0.1} onChange={v => set({ R: v })} /><Field label="C (mF)" value={s.C} min={0.1} max={2} step={0.05} onChange={v => set({ C: v })} /></>}
        {s.model === 'res' && <Field label="R (kΩ)" value={s.R} min={0.5} max={10} step={0.1} onChange={v => set({ R: v })} />}
        {s.model === 'spring' && <Field label="k (N/m)" value={s.k} min={1} max={20} step={0.5} onChange={v => set({ k: v })} />}
        <Tex>{M.tex}</Tex>
        <p className="note">{M.unit} = {+r.a0.toFixed(3)}{(s.model === 'diff' && s.input !== 'sine' && s.input !== 'tri' && s.input !== 'ramp') ? ' · مشتق ورودی ناپیوسته ضربه است؛ خروجی برش خورده نمایش داده می‌شود.' : ''}</p>
        <div className="bl-sc"><Schem model={s.model} /></div>
      </Card>
      <div className="pzr">
        <Card title="نمودار بلوکی معادل"><div className="bl-sc">{graph && <BlockGraph g={graph} />}</div></Card>
        <Card title="سطح سه‌بعدی پاسخ" sub="محور عمق = پارامتر سیستم · خط زرد = مقدار فعلی"><Chart3D items={items} labels={{ x: 't (s)', y: M.unit.split(' ')[0], z: 'y' }} height={400} /></Card>
        <Card title="ورودی و خروجی"><AdvPlot xlabel="t (s)" height={220} layers={[{ x: r.ts, y: r.xs, color: 'hi', label: 'x(t)' }, { x: r.ts, y: r.cur, color: 'amber', kind: 'area', label: 'y(t)' }]} resetKey={s.model + s.input} /></Card>
      </div>
    </div>
  )
}
