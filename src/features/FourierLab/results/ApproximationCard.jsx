import { Card, Metric } from '../../../components/ui.jsx'
import Plot from '../../../components/AdvPlot.jsx'
import { fa, nfa } from '../../../engine/format.js'

export default function ApproximationCard({ f, W, timeSeries, pv, gibbs }) {
  return (
    <Card title="سیگنال و تقریب جمع جزئی" sub={`x_N(t) = Σ aₖ e^(jkω₀t) ,  |k| ≤ ${fa(f.N)}`}>
      <Plot series={timeSeries} xRange={[-W.T * 0.5, W.T * 1.5]} height={290} xLabel="t" />
      <div className="metrics mt">
        <Metric label="توان گرفته‌شده (پارسوال)" mono>
          {nfa(pv.ratio * 100, 2)}٪
        </Metric>
        <Metric label="Σ|aₖ|² کل" mono>
          {nfa(pv.total, 4)}
        </Metric>
        <Metric label="پرش در ناپیوستگی" mono>
          {gibbs.jump ? nfa(gibbs.jump, 2) : 'ندارد'}
        </Metric>
        <Metric label="فراجهش گیبس" mono>
          {gibbs.jump ? `${nfa(gibbs.percent, 1)}٪` : '—'}
        </Metric>
      </div>
    </Card>
  )
}
