import { useLab } from '../../app/store.js'
import { DT_PRESETS, CT_PRESETS } from '../../engine/convolution.js'
import { useSignals } from './model/scenario.js'
import { useConvLab } from './model/useConvLab.js'
import { usePlayback } from './model/usePlayback.js'
import ConvSidebar from './sidebar/ConvSidebar.jsx'
import ConvResults from './results/ConvResults.jsx'

export default function ConvLab() {
  const c = useLab(s => s.conv)
  const patch = useLab(s => s.patch)
  const set = o => patch('conv', o)
  const S = useSignals(c)
  const dt = c.mode === 'dt'
  const [lo, hi] = S.view
  const list = dt ? DT_PRESETS : CT_PRESETS
  const cur = dt ? c.n : c.t

  usePlayback({ c, lo, hi, dt })
  const model = useConvLab({ lo, hi, S, dt, c, set })

  return (
    <div className="lab">
      <ConvSidebar c={c} set={set} switchMode={model.switchMode} list={list} S={S} dt={dt} cur={cur} lo={lo} hi={hi} />
      <ConvResults S={S} dt={dt} c={c} lo={lo} hi={hi} {...model} />
    </div>
  )
}
