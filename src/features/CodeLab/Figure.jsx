import { useMemo } from 'react'
import { Card } from '../../components/ui.jsx'
import Plot from '../../components/AdvPlot.jsx'
import Chart3D from '../../scene3d/Chart3D/Chart3D.jsx'

function range(series) {
  let lo = Infinity
  let hi = -Infinity
  for (const s of series) {
    for (const v of s.x) {
      if (v === null) continue
      lo = Math.min(lo, v)
      hi = Math.max(hi, v)
    }
  }
  if (!Number.isFinite(lo)) return [-1, 1]
  if (hi - lo < 1e-12) return [lo - 1, hi + 1]
  const pad = (hi - lo) * 0.04
  return [lo - pad, hi + pad]
}

function Axes({ ax }) {
  const isThree = ax.three.length > 0
  const series = useMemo(
    () =>
      ax.series.map(s => ({
        kind: s.kind,
        x: s.x,
        y: s.y,
        color: s.color,
        label: s.label,
        width: s.width,
        dash: s.dash ? [6, 4] : undefined,
        r: 3.2
      })),
    [ax.series]
  )
  const xr = ax.xlim || range(ax.series)
  if (isThree)
    return (
      <Chart3D
        items={ax.three}
        labels={{ x: ax.xlabel, y: ax.ylabel, z: ax.zlabel }}
        height={ax.three.length ? 420 : 300}
      />
    )
  return (
    <Plot
      series={series}
      xRange={xr}
      yRange={ax.ylim || undefined}
      height={250}
      xLabel={ax.xlabel}
      yLabel={ax.ylabel}
    />
  )
}

export default function Figure({ fig, index }) {
  const cols = Math.max(1, fig.cols)
  const hasThree = fig.axes.some(a => a.three.length)
  return (
    <Card title={fig.title || `Figure ${index + 1}`} sub={hasThree ? 'تعاملی · سه‌بعدی' : 'تعاملی'}>
      <div className="figgrid" style={{ gridTemplateColumns: `repeat(${cols},minmax(0,1fr))` }}>
        {fig.axes.map((ax, i) => (
          <div key={i} className="figcell">
            {ax.title && <p className="axt lt">{ax.title}</p>}
            <Axes ax={ax} />
          </div>
        ))}
      </div>
    </Card>
  )
}
