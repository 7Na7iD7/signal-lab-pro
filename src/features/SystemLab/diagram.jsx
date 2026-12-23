import { useMemo } from 'react'
import Plot from '../../components/AdvPlot.jsx'
import { nfa } from '../../engine/format.js'
import BlockGraph from '../../components/BlockGraph.jsx'
import { buildGraph, rhs } from '../../engine/blockgraph.js'

export function Diagram({ kind, a, b, dt }) {
  const graph = useMemo(() => buildGraph(b ? kind : 'single', [rhs(a), b && rhs(b)], dt), [kind, a, b, dt])
  if (graph)
    return (
      <div className="bl-sc">
        <BlockGraph g={graph} />
      </div>
    )
  const X = dt ? 'x[n]' : 'x(t)'
  const Y = dt ? 'y[n]' : 'y(t)'
  const short = s => (s.length > 16 ? s.slice(0, 15) + '…' : s)
  const Arrow = ({ x1, y1, x2, y2 }) => (
    <g>
      <path className="ln" d={`M${x1} ${y1}L${x2} ${y2}`} />
      <path className="ar" d={`M${x2} ${y2}l-8 -4v8z`} />
    </g>
  )
  if (!b) {
    return (
      <svg className="diagram" viewBox="0 0 520 90" role="img" aria-label="نمودار بلوکی">
        <text x="10" y="50">
          {X}
        </text>
        <Arrow x1={60} y1={45} x2={150} y2={45} />
        <rect className="bx" x="150" y="20" width="220" height="50" rx="10" />
        <text x="260" y="50" style={{ textAnchor: 'middle' }}>
          {short(a)}
        </text>
        <Arrow x1={370} y1={45} x2={455} y2={45} />
        <text x="462" y="50">
          {Y}
        </text>
      </svg>
    )
  }
  if (kind === 'series') {
    return (
      <svg className="diagram" viewBox="0 0 640 90" role="img" aria-label="اتصال سری">
        <text x="6" y="50">
          {X}
        </text>
        <Arrow x1={50} y1={45} x2={100} y2={45} />
        <rect className="bx" x="100" y="20" width="190" height="50" rx="10" />
        <text x="195" y="50" style={{ textAnchor: 'middle' }}>
          {short(a)}
        </text>
        <Arrow x1={290} y1={45} x2={340} y2={45} />
        <rect className="bx" x="340" y="20" width="190" height="50" rx="10" />
        <text x="435" y="50" style={{ textAnchor: 'middle' }}>
          {short(b)}
        </text>
        <Arrow x1={530} y1={45} x2={580} y2={45} />
        <text x="586" y="50">
          {Y}
        </text>
      </svg>
    )
  }
  return (
    <svg className="diagram" viewBox="0 0 560 150" role="img" aria-label="اتصال موازی">
      <text x="6" y="80">
        {X}
      </text>
      <path className="ln" d="M50 75H90M90 35V115M90 35H130M90 115H130" />
      <rect className="bx" x="130" y="12" width="190" height="46" rx="10" />
      <text x="225" y="40" style={{ textAnchor: 'middle' }}>
        {short(a)}
      </text>
      <rect className="bx" x="130" y="92" width="190" height="46" rx="10" />
      <text x="225" y="120" style={{ textAnchor: 'middle' }}>
        {short(b)}
      </text>
      <path className="ln" d="M320 35H380M320 115H380M380 35V115" />
      <circle className="bx" cx="410" cy="75" r="20" />
      <text x="410" y="80" style={{ textAnchor: 'middle' }}>
        Σ
      </text>
      <Arrow x1={380} y1={75} x2={390} y2={75} />
      <Arrow x1={430} y1={75} x2={490} y2={75} />
      <text x="496" y="80">
        {Y}
      </text>
    </svg>
  )
}

export function Evidence({ propId, res, dt }) {
  const r = res[propId]
  const ev = r && r.evidence
  const range = dt ? [-12, 12] : [-6, 6]
  const grid = useMemo(() => {
    if (dt) return Array.from({ length: 25 }, (_, i) => i - 12)
    return Array.from({ length: 481 }, (_, i) => -6 + (12 * i) / 480)
  }, [dt])
  if (!ev) return <p className="muted">برای این ویژگی نمونه‌ی نمایشی وجود ندارد.</p>
  const kind = dt ? 'stem' : 'line'
  const mk = (f, color, label, extra = {}) => ({ kind, x: grid, y: grid.map(f), color, label, ...extra })
  let top
  if (propId === 'additive') {
    top = [
      mk(ev.x1, 'hi', 'x₁'),
      mk(ev.x2, 'amber', 'x₂'),
      mk(ev.input, 'violet', 'x₁+x₂', { dash: dt ? undefined : [5, 4] })
    ]
  } else if (propId === 'stable') {
    top = [mk(ev.input, 'hi', 'x (کراندار)')]
  } else {
    top = [
      mk(ev.x || ev.input, 'hi', 'x'),
      ...(ev.input && ev.x ? [mk(ev.input, 'amber', 'x تغییریافته', { dash: dt ? undefined : [5, 4] })] : [])
    ]
  }
  const bottom =
    propId === 'stable'
      ? [mk(ev.y, 'rose', 'y')]
      : [mk(ev.a, 'hi', ev.labelA), mk(ev.b, 'amber', ev.labelB, { dash: dt ? undefined : [6, 4], width: 2.4 })]
  const vl =
    ev.t0 !== undefined && (propId === 'memoryless' || propId === 'causal') ? [{ x: ev.t0, color: 'rose' }] : []
  return (
    <div className="grid2">
      <div>
        <p className="muted small">ورودی‌های آزمون</p>
        <Plot series={top} xRange={range} height={210} vlines={vl} />
      </div>
      <div>
        <p className="muted small">خروجی‌ها {r.diff !== undefined && `· بیشینه‌ی اختلاف ${nfa(r.diff, 4)}`}</p>
        <Plot series={bottom} xRange={range} height={210} vlines={vl} />
      </div>
    </div>
  )
}

export const VERDICT = [
  ['linear', 'خطی', 'غیرخطی'],
  ['timeInvariant', 'تغییرناپذیر با زمان', 'متغیر با زمان'],
  ['memoryless', 'بی‌حافظه', 'دارای حافظه'],
  ['causal', 'علّی', 'غیرعلّی'],
  ['stable', 'پایدار', 'ناپایدار']
]
