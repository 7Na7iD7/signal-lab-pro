import { useMemo } from 'react'
import { layout } from '../engine/blockgraph.js'

const SYM = { sum: 'Σ', mul: '×', div: '÷', pow: '^' }

export default function BlockGraph({ g }) {
  const L = useMemo(() => layout(g.nodes), [g])
  const { pos, W, H } = L
  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      dir="ltr"
      style={{ minWidth: Math.min(W, 760) }}
      role="img"
      aria-label="نمودار بلوکی"
    >
      <defs>
        <marker id="ar2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
          <path d="M0 0L10 5L0 10z" fill="var(--t2)" />
        </marker>
      </defs>
      {g.nodes.map(n =>
        n.ins.map((s, k) => {
          const a = pos[s],
            b = pos[n.id],
            round = ['sum', 'mul', 'div', 'pow'].includes(n.type)
          const x1 = a.x + a.w / 2,
            y1 = a.y,
            x2 = b.x - b.w / 2,
            y2 = b.y + (n.ins.length > 1 ? (k - (n.ins.length - 1) / 2) * 12 : 0),
            xm = x1 + (x2 - x1) / 2
          return (
            <g key={`${s}-${n.id}-${k}`}>
              <path className="bl-w" d={`M${x1} ${y1}H${xm}V${y2}H${x2}`} markerEnd="url(#ar2)" />
              {n.type === 'sum' && (n.signs[k] < 0 || n.ins.length > 1 || n.back) && (
                <text className="bl-s" x={x2 - 14} y={y2 - 6} style={{ textAnchor: 'middle' }}>
                  {n.signs[k] < 0 ? '−' : '+'}
                </text>
              )}
              {round && n.type !== 'sum' && (
                <text className="bl-s" x={x2 - 14} y={y2 - 6} style={{ textAnchor: 'middle' }}>
                  {k ? '2' : '1'}
                </text>
              )}
            </g>
          )
        })
      )}
      {g.nodes.map(n =>
        (n.back || []).map(sid => {
          const a = pos[sid],
            b = pos[n.id],
            x1 = a.x + a.w / 2,
            yb = H - 24
          return (
            <g key={`b${sid}-${n.id}`}>
              <path className="bl-w" d={`M${x1} ${a.y}H${x1 + 16}V${yb}H${b.x}V${b.y + 15}`} markerEnd="url(#ar2)" />
              <text className="bl-s" x={b.x + 12} y={b.y + 30} style={{ textAnchor: 'middle' }}>
                {n.bsign < 0 ? '−' : '+'}
              </text>
            </g>
          )
        })
      )}
      {g.nodes.map(n => {
        const p = pos[n.id],
          t = n.type
        if (t === 'in' || t === 'out')
          return (
            <g key={n.id}>
              <circle cx={t === 'in' ? p.x + p.w / 2 : p.x - p.w / 2} cy={p.y} r="3.5" fill="var(--hi)" />
              <text className="bl-t" x={p.x} y={p.y - 14} style={{ textAnchor: 'middle' }}>
                {n.label}
              </text>
            </g>
          )
        if (SYM[t])
          return (
            <g key={n.id}>
              <circle className="bl-b" cx={p.x} cy={p.y} r="15" />
              <text className="bl-t" x={p.x} y={p.y} style={{ textAnchor: 'middle' }}>
                {SYM[t]}
              </text>
            </g>
          )
        if (t === 'gain')
          return (
            <g key={n.id}>
              <polygon className="bl-b" points={`${p.x - 26},${p.y - 20} ${p.x - 26},${p.y + 20} ${p.x + 26},${p.y}`} />
              <text className="bl-t" x={p.x - 8} y={p.y} style={{ textAnchor: 'middle' }}>
                {n.label}
              </text>
            </g>
          )
        return (
          <g key={n.id}>
            <rect
              className="bl-b"
              x={p.x - p.w / 2}
              y={p.y - 20}
              width={p.w}
              height="40"
              rx="9"
              strokeDasharray={t === 'const' || t === 'time' ? '4 3' : undefined}
            />
            <text className="bl-t" x={p.x} y={p.y} style={{ textAnchor: 'middle' }}>
              {n.label}
            </text>
          </g>
        )
      })}
    </svg>
  )
}
