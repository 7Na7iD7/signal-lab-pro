import { useMemo } from 'react'
import { useLab } from '../../app/store.js'
import { Card } from '../../components/ui.jsx'
import { solve, rootLocusItems } from './model.js'
import BlockForm from './BlockForm.jsx'
import Summary from './Summary.jsx'
import Results from './Results.jsx'

export default function BlockLab() {
  const s = useLab(st => st.blk)
  const patch = useLab(st => st.patch)
  const set = o => patch('blk', o)
  const { topo, sign } = s
  const r = useMemo(() => solve(s), [s])
  const rl = useMemo(() => rootLocusItems(r, topo, sign), [r, topo, sign])
  return (
    <div className="pzgrid">
      <Card title="ساختار و بلوک‌ها" sub="ضرایب از بالاترین توان s">
        <BlockForm s={s} set={set} />
        <Summary r={r} topo={topo} sign={sign} />
      </Card>
      <Results r={r} rl={rl} topo={topo} sign={sign} />
    </div>
  )
}
