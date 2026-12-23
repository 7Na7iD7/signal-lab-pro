export const q = v => String(+v.toFixed(3))
export const Bx = ({ x, y, w = 84, h = 44, t, dim }) => (
  <g opacity={dim ? 0.35 : 1}>
    <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx="8" className="bl-b" />
    <text x={x} y={y} className="bl-t">
      {t}
    </text>
  </g>
)
export const Ar = ({ x1, y1, x2, y2 }) => <line x1={x1} y1={y1} x2={x2} y2={y2} className="bl-w" markerEnd="url(#ar)" />
export const Ln = ({ x1, y1, x2, y2 }) => <line x1={x1} y1={y1} x2={x2} y2={y2} className="bl-w" />
export const Sm = ({ x, y, a = '+', b = '−' }) => (
  <g>
    <circle cx={x} cy={y} r="12" className="bl-b" />
    <text x={x - 18} y={y - 10} className="bl-s">
      {a}
    </text>
    <text x={x - 3} y={y + 24} className="bl-s">
      {b}
    </text>
  </g>
)
export const Defs = () => (
  <defs>
    <marker id="ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0 0L10 5L0 10z" fill="var(--t2)" />
    </marker>
  </defs>
)
