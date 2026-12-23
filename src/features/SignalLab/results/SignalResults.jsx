import { Card } from '../../../components/ui.jsx'
import Plot from '../../../components/AdvPlot.jsx'
import Helix3D from '../../../scene3d/Helix3D/Helix3D.jsx'
import MetricsCard from './MetricsCard.jsx'
import SamplingCard from './SamplingCard.jsx'

export default function SignalResults(props) {
  const { sig, dt, signal, params, cseries, cplx, view, metrics, classify, eoPlots, samp, data, alias, helixCurves } =
    props
  return (
    <div className="stack">
      <Card title="نمودار" sub={signal.error ? '' : dt ? 'سیگنال گسسته' : 'سیگنال پیوسته'}>
        <div className="formula">{signal.error ? '—' : `x${dt ? '[n]' : '(t)'} = ${signal.label}`}</div>
        <div className="mt">
          <Plot series={cseries} xRange={cplx ? [-6, 6] : view} height={280} xLabel={dt ? 'n' : 't'} />
        </div>
      </Card>
      {metrics && <MetricsCard sig={sig} dt={dt} metrics={metrics} classify={classify} params={params} />}
      {eoPlots && (
        <div className="grid2">
          <Card title="بخش زوج  xₑ = (x(t) + x(−t))/2">
            <Plot series={eoPlots.even} xRange={view} height={190} />
          </Card>
          <Card title="بخش فرد  xₒ = (x(t) − x(−t))/2">
            <Plot series={eoPlots.odd} xRange={view} height={190} />
          </Card>
        </div>
      )}
      {samp && <SamplingCard sig={sig} view={view} data={data} samp={samp} alias={alias} />}
      {helixCurves && (
        <Card title="نمایش سه‌بعدی نمایی مختلط" sub="e^((a+jb)t) = e^(at)·(cos bt + j sin bt)" tight>
          <Helix3D
            curves={helixCurves}
            height={400}
            labels={['t', 'Re', 'Im']}
            hint="تصویر منحنی روی دیوار پشتی همان cos و روی کف همان sin است"
          />
        </Card>
      )}
    </div>
  )
}
