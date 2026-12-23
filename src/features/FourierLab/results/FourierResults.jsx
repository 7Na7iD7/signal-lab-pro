import { Card } from '../../../components/ui.jsx'
import Plot from '../../../components/AdvPlot.jsx'
import PhasorCanvas from '../../../components/PhasorCanvas.jsx'
import Helix3D from '../../../scene3d/Helix3D/Helix3D.jsx'
import ApproximationCard from './ApproximationCard.jsx'
import CoefficientsCard from './CoefficientsCard.jsx'

export default function FourierResults({ f, W, fp, coefs, out, timeSeries, pv, gibbs, spectrumSeries, Kshow, helix }) {
  return (
    <div className="stack">
      <ApproximationCard f={f} W={W} timeSeries={timeSeries} pv={pv} gibbs={gibbs} />
      <div className="grid2">
        <Card title="طیف دامنه‌ی ضرایب" sub="k = شماره‌ی هارمونیک">
          <Plot series={spectrumSeries} xRange={[-Kshow - 1, Kshow + 1]} height={250} xLabel="k" />
        </Card>
        <CoefficientsCard f={f} W={W} fp={fp} coefs={coefs} out={out} />
      </div>
      <Card title="فازورهای چرخان" tight>
        <PhasorCanvas coefs={out && f.audio === 'output' ? out : coefs} N={f.N} T={W.T} height={340} />
      </Card>
      <Card title="نمای سه‌بعدی z(t) = Σ aₖ e^(jkω₀t)" tight>
        <Helix3D
          curves={helix}
          height={420}
          labels={['t', 'Re', 'Im']}
          hint="سایه‌ی منحنی روی دیوار پشتی همان شکل موج x_N(t) است"
        />
      </Card>
    </div>
  )
}
