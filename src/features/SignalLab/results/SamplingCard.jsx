import { Card } from '../../../components/ui.jsx'
import Plot from '../../../components/AdvPlot.jsx'
import { nfa } from '../../../engine/format.js'

export default function SamplingCard({ sig, view, data, samp, alias }) {
  return (
    <Card title="نمونه‌برداری و بازسازی" sub={`fₛ = ${nfa(1 / sig.Ts, 2)} Hz`}>
      <Plot
        height={280}
        xRange={view}
        series={[
          { kind: 'line', x: data.x, y: data.y, color: 'hi', width: 1.6, alpha: 0.7, label: 'x(t)' },
          { kind: 'line', x: samp.hold.x, y: samp.hold.y, color: 'amber', width: 1.6, label: 'D/A' },
          { kind: 'stem', x: samp.stems.x, y: samp.stems.y, color: 'rose', label: 'x[n]=x(nTₛ)' }
        ]}
      />
      {alias && (
        <p className={`note mt ${alias.aliased ? 'warn' : ''}`}>
          {alias.aliased
            ? `فرکانس سیگنال ${nfa(alias.f0, 2)} Hz بیشتر از نایکوئیست ${nfa(alias.nyq, 2)} Hz است؛ نمونه‌ها سیگنالی با فرکانس ظاهری ${nfa(alias.apparent, 2)} Hz را نشان می‌دهند (همپوشانی طیف).`
            : `فرکانس سیگنال ${nfa(alias.f0, 2)} Hz کمتر از نایکوئیست ${nfa(alias.nyq, 2)} Hz است؛ بازسازی بدون همپوشانی ممکن است.`}
        </p>
      )}
    </Card>
  )
}
