import { useLab } from '../../app/store.js'
import { CT_SYSTEMS, DT_SYSTEMS, summary } from '../../engine/systems.js'
import { useSystemAnalysis } from './useSystemAnalysis.js'
import SystemSidebar from './SystemSidebar.jsx'
import SystemResults from './SystemResults.jsx'

export default function SystemLab() {
  const sys = useLab(s => s.sys)
  const patch = useLab(s => s.patch)
  const set = o => patch('sys', o)
  const dt = sys.domain === 'dt'
  const catalog = dt ? DT_SYSTEMS : CT_SYSTEMS
  const { built, res } = useSystemAnalysis(sys, catalog)
  const sum = res ? summary(res) : null
  const v = dt ? 'n' : 't'

  const changeDomain = d => {
    const list = d === 'dt' ? DT_SYSTEMS : CT_SYSTEMS
    set({
      domain: d,
      id: list[0].id,
      other: list[Math.min(1, list.length - 1)].id,
      custom: d === 'dt' ? '2*x(n-1) + x(n)^2' : '',
      useCustom: false
    })
  }

  return (
    <div className="lab">
      <SystemSidebar sys={sys} set={set} changeDomain={changeDomain} catalog={catalog} built={built} dt={dt} v={v} />
      <SystemResults sys={sys} set={set} built={built} dt={dt} res={res} sum={sum} />
    </div>
  )
}
