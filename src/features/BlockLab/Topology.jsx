import { Bx, Ar, Ln, Sm, Defs } from './svg.jsx'

export default function Topology({ topo, sign }) {
  if (topo === 'series')
    return (
      <svg viewBox="0 0 520 110" dir="ltr">
        <Defs />
        <Ar x1="20" y1="55" x2="68" y2="55" />
        <Bx x={110} y={55} t="G₁(s)" />
        <Ar x1="152" y1="55" x2="248" y2="55" />
        <Bx x={290} y={55} t="G₂(s)" />
        <Ar x1="332" y1="55" x2="440" y2="55" />
        <text x="8" y="40" className="bl-s">
          u
        </text>
        <text x="470" y="40" className="bl-s">
          y
        </text>
      </svg>
    )
  if (topo === 'parallel')
    return (
      <svg viewBox="0 0 520 170" dir="ltr">
        <Defs />
        <Ln x1="20" y1="85" x2="80" y2="85" />
        <Ln x1="80" y1="40" x2="80" y2="130" />
        <Ar x1="80" y1="40" x2="168" y2="40" />
        <Bx x={210} y={40} t="G₁(s)" />
        <Ln x1="252" y1="40" x2="380" y2="40" />
        <Ar x1="80" y1="130" x2="168" y2="130" />
        <Bx x={210} y={130} t="G₂(s)" />
        <Ln x1="252" y1="130" x2="380" y2="130" />
        <Ar x1="380" y1="40" x2="380" y2="73" />
        <Ar x1="380" y1="130" x2="380" y2="97" />
        <Sm x={380} y={85} a="" b="" />
        <Ar x1="392" y1="85" x2="480" y2="85" />
        <text x="8" y="70" className="bl-s">
          u
        </text>
        <text x="486" y="70" className="bl-s">
          y
        </text>
      </svg>
    )
  return (
    <svg viewBox="0 0 520 170" dir="ltr">
      <Defs />
      <Ar x1="20" y1="60" x2="108" y2="60" />
      <Sm x={120} y={60} a="+" b={sign < 0 ? '−' : '+'} />
      <Ar x1="132" y1="60" x2="198" y2="60" />
      <Bx x={240} y={60} t="G(s)" />
      <Ln x1="282" y1="60" x2="420" y2="60" />
      <Ar x1="420" y1="60" x2="500" y2="60" />
      <Ln x1="380" y1="60" x2="380" y2="135" />
      <Ln x1="380" y1="135" x2="282" y2="135" />
      <Bx x={240} y={135} t="H(s)" />
      <Ln x1="198" y1="135" x2="120" y2="135" />
      <Ar x1="120" y1="135" x2="120" y2="74" />
      <text x="8" y="45" className="bl-s">
        u
      </text>
      <text x="486" y="45" className="bl-s">
        y
      </text>
    </svg>
  )
}
