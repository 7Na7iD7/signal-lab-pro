import BaseCard from './BaseCard.jsx'
import TransformCard from './TransformCard.jsx'
import PresetCard from './PresetCard.jsx'
import ToolsCard from './ToolsCard.jsx'

export default function SignalSidebar({ sig, changeDomain, set, list, dt, base, signal, params }) {
  return (
    <aside className="side">
      <BaseCard sig={sig} changeDomain={changeDomain} set={set} list={list} dt={dt} />
      <TransformCard sig={sig} set={set} dt={dt} base={base} signal={signal} params={params} />
      <PresetCard set={set} />
      <ToolsCard sig={sig} set={set} dt={dt} />
    </aside>
  )
}
