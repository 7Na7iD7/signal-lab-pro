import { realization } from '../../engine/blocks.js'
import { q, Bx, Ar, Ln, Sm, Defs } from './svg.jsx'

export default function DirectForm({ num, den }) {
  const { n, a, b } = realization(num, den)
  if (n < 1 || n > 5) return <p className="note">تحقق مستقیم برای مرتبه‌ی ۱ تا ۵ رسم می‌شود.</p>
  const X = k => 150 + 100 * k,
    xe = X(n) + 70,
    W = xe + 80
  return (
    <svg viewBox={`0 0 ${W} 215`} dir="ltr" style={{ minWidth: W * 0.8 }}>
      <Defs />
      <Ln x1="20" y1="100" x2="78" y2="100" />
      <text x="8" y="86" className="bl-s">
        u
      </text>
      <Sm x={90} y={100} a="" b="−" />
      <Ar x1="102" y1="100" x2={X(0)} y2="100" />
      {Array.from({ length: n }, (_, k) => (
        <g key={k}>
          <Ln x1={X(k)} y1="100" x2={X(k) + 25} y2="100" />
          <Bx x={X(k) + 50} y={100} w={50} h={36} t="1/s" />
          <Ar x1={X(k) + 75} y1="100" x2={X(k + 1)} y2="100" />
        </g>
      ))}
      {b.map((v, i) => (
        <g key={'b' + i}>
          <Ln x1={X(i)} y1="100" x2={X(i)} y2="20" />
          <Bx x={X(i)} y={60} w={52} h={24} t={q(v)} dim={!v} />
        </g>
      ))}
      <Ln x1={X(0)} y1="20" x2={xe - 12} y2="20" />
      <Sm x={xe} y={20} a="" b="" />
      <Ar x1={xe + 12} y1="20" x2={xe + 66} y2="20" />
      <text x={xe + 40} y="8" className="bl-s">
        y
      </text>
      {a.map((v, i) => (
        <g key={'a' + i}>
          <Ln x1={X(i + 1)} y1="100" x2={X(i + 1)} y2="190" />
          <Bx x={X(i + 1)} y={145} w={52} h={24} t={q(-v)} dim={!v} />
        </g>
      ))}
      <Ln x1={X(n)} y1="190" x2="90" y2="190" />
      <Ar x1="90" y1="190" x2="90" y2="113" />
      <text x={X(0) - 14} y="116" className="bl-s">
        p₀
      </text>
    </svg>
  )
}
