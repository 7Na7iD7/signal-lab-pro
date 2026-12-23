import { Card } from '../../../components/ui.jsx'
import Plot from '../../../components/AdvPlot.jsx'
import { fa, nfa } from '../../../engine/format.js'

export default function ConvPlots({ dt, c, lo, hi, yNow, plotA, plotB, plotC }) {
  return (
    <>
      <Card
        title="وارونه‌سازی و لغزاندن"
        sub={dt ? `y[${fa(Math.round(c.n))}] = Σ x[k]·h[${fa(Math.round(c.n))}−k]` : `t = ${nfa(c.t, 2)}`}
      >
        <Plot
          series={plotA}
          xRange={[lo - (dt ? 1.5 : 1), hi + (dt ? 1.5 : 1)]}
          height={230}
          xLabel={dt ? 'k' : 'τ'}
          vlines={dt ? [] : [{ x: c.t, color: 'amber' }]}
        />
      </Card>
      <div className="grid2">
        <Card title="حاصل‌ضرب" sub={dt ? `مجموع = ${nfa(yNow, 3)}` : `مساحت = ${nfa(yNow, 3)}`}>
          <Plot
            series={plotB}
            xRange={[lo - (dt ? 1.5 : 1), hi + (dt ? 1.5 : 1)]}
            height={220}
            xLabel={dt ? 'k' : 'τ'}
          />
        </Card>
        <Card
          title="خروجی"
          sub={dt ? `y[${fa(Math.round(c.n))}] = ${nfa(yNow, 3)}` : `y(${nfa(c.t, 2)}) = ${nfa(yNow, 3)}`}
        >
          <Plot
            series={plotC}
            xRange={[lo - (dt ? 1.5 : 0), hi + (dt ? 1.5 : 0)]}
            height={220}
            xLabel={dt ? 'n' : 't'}
            vlines={dt ? [{ x: Math.round(c.n), color: 'amber' }] : [{ x: c.t, color: 'amber' }]}
          />
        </Card>
      </div>
    </>
  )
}
