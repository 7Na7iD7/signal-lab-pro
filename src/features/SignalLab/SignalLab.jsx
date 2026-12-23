import { useLab } from '../../app/store.js'
import { useSignalModel } from './model/useSignalModel.js'
import SignalSidebar from './sidebar/SignalSidebar.jsx'
import SignalResults from './results/SignalResults.jsx'

export default function SignalLab() {
  const sig = useLab(s => s.sig)
  const patch = useLab(s => s.patch)
  const set = o => patch('sig', o)
  const model = useSignalModel(sig)
  const { dt, list, base, signal, params } = model

  const changeDomain = d => {
    if (d === sig.domain) return
    const patchObj = { domain: d }
    if (d === 'dt') {
      patchObj.t0 = Math.round(sig.t0)
      if (sig.base === 'custom') patchObj.src = 'cos(2*n)'
      if (sig.base === 'cexp') patchObj.base = 'cos'
    } else if (sig.base === 'custom') patchObj.src = '2*delta(t) + delta(t-1) - 3*delta(t+2)'
    set(patchObj)
  }

  return (
    <div className="lab">
      <SignalSidebar
        sig={sig}
        changeDomain={changeDomain}
        set={set}
        list={list}
        dt={dt}
        base={base}
        signal={signal}
        params={params}
      />
      <SignalResults sig={sig} {...model} />
    </div>
  )
}
