import { Seg, Chips } from '../../components/ui.jsx'
import { NEST } from './presets.js'

export default function BlockForm({ s, set }) {
  const { topo, sign } = s
  const f = (label, k) => (
    <label className="blf">
      <span>{label}</span>
      <input dir="ltr" value={s[k]} onChange={e => set({ [k]: e.target.value })} />
    </label>
  )
  return (
    <>
      <Seg
        value={topo}
        onChange={v => set({ topo: v })}
        options={[
          { value: 'direct', label: 'تحقق مستقیم' },
          { value: 'series', label: 'سری' },
          { value: 'parallel', label: 'موازی' },
          { value: 'fb', label: 'فیدبک' },
          { value: 'nested', label: 'تودرتو' }
        ]}
      />
      {topo === 'nested' && (
        <>
          <label className="blf">
            <span>عبارت</span>
            <input dir="ltr" value={s.expr} onChange={e => set({ expr: e.target.value })} />
          </label>
          {['G1', 'G2', 'G3', 'G4', 'G5', 'G6'].map(k => (
            <label key={k} className="blf">
              <span>{k} = صورت | مخرج</span>
              <input
                dir="ltr"
                value={(s.blocks || {})[k] || ''}
                onChange={e => set({ blocks: { ...s.blocks, [k]: e.target.value } })}
              />
            </label>
          ))}
          <Chips
            value=""
            onChange={v => set(NEST[v])}
            options={Object.entries(NEST).map(([value, p]) => ({ value, label: p.name }))}
          />
          <p className="note">* سری · + موازی · − تفاضل · fb(G,H) فیدبک منفی · fbp(G,H) فیدبک مثبت</p>
        </>
      )}
      {topo !== 'nested' && (
        <>
          {f(topo === 'fb' ? 'G(s) صورت' : topo === 'direct' ? 'H(s) صورت' : 'G₁ صورت', 'g1n')}
          {f(topo === 'fb' ? 'G(s) مخرج' : topo === 'direct' ? 'H(s) مخرج' : 'G₁ مخرج', 'g1d')}
          {topo !== 'direct' && (
            <>
              {f(topo === 'fb' ? 'H(s) صورت' : 'G₂ صورت', 'g2n')}
              {f(topo === 'fb' ? 'H(s) مخرج' : 'G₂ مخرج', 'g2d')}
            </>
          )}
        </>
      )}
      {topo === 'fb' && (
        <Seg
          value={String(sign)}
          onChange={v => set({ sign: +v })}
          options={[
            { value: '-1', label: 'فیدبک منفی' },
            { value: '1', label: 'فیدبک مثبت' }
          ]}
        />
      )}
    </>
  )
}
