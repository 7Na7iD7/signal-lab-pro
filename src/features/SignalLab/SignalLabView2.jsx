import SignalLabView1 from './SignalLabView1.jsx'
import { Card } from '../../components/ui.jsx'
import Plot from '../../components/AdvPlot.jsx'
import { Metric } from '../../components/ui.jsx'
import { nfa } from '../../engine/format.js'
import { fa } from '../../engine/format.js'
import { num } from '../../engine/format.js'
import { Badge } from '../../components/ui.jsx'
import Helix3D from '../../scene3d/Helix3D.jsx'

export default function SignalLabView2({ sig, changeDomain, set, list, dt, base, signal, params, cseries, cplx, view, metrics, classify, eoPlots, samp, data, alias, helixCurves }) {
  return (
    <div className="lab">
      <SignalLabView1 sig={sig} changeDomain={changeDomain} set={set} list={list} dt={dt} base={base} signal={signal} params={params} />

      <div className="stack">
        <Card title="نمودار" sub={signal.error ? '' : dt ? 'سیگنال گسسته' : 'سیگنال پیوسته'}>
          <div className="formula">{signal.error ? '—' : `x${dt ? '[n]' : '(t)'} = ${signal.label}`}</div>
          <div className="mt">
            <Plot series={cseries} xRange={cplx ? [-6, 6] : view} height={280} xLabel={dt ? 'n' : 't'} />
          </div>
        </Card>

        {metrics && (
          <Card title="ویژگی‌ها" sub={classify}>
            <div className="metrics">
              <Metric label="انرژی E = Σ|x|²" mono>
                {Number.isFinite(metrics.energy) ? nfa(metrics.energy, 3) : '∞'}
              </Metric>
              <Metric label="توان متوسط P" mono>
                {Number.isFinite(metrics.power) ? nfa(metrics.power, 3) : '∞'}
              </Metric>
              <Metric label="تناوب">
                {metrics.periodic ? (
                  <span>
                    متناوب · {metrics.period ? (dt ? `N = ${fa(metrics.period)}` : `T = ${nfa(metrics.period, 3)}`) : 'ثابت'}
                  </span>
                ) : (
                  'نامتناوب'
                )}
              </Metric>
              <Metric label="تقارن">
                {metrics.even && metrics.odd ? 'صفر' : metrics.even ? 'زوج' : metrics.odd ? 'فرد' : 'نه زوج نه فرد'}
              </Metric>
            </div>
            {dt && ['sin', 'cos'].includes(sig.base) && (
              <p className="note mt">
                شرط تناوب سینوسی گسسته: Ω/۲π گویا باشد. برای Ω = {nfa(params.w * sig.scale, 3)} داریم Ω/۲π ={' '}
                <span className="math">{num((params.w * sig.scale) / (2 * Math.PI), 4)}</span> ← {metrics.periodic ? <Badge ok>گویا · متناوب</Badge> : <Badge ok={false}>غیرمتناوب</Badge>}
              </p>
            )}
            {!dt && ['sin', 'cos'].includes(sig.base) && (
              <p className="note mt">
                برای سینوسی پیوسته همواره T = ۲π/ω = <span className="math">{num((2 * Math.PI) / (params.w * sig.scale), 4)}</span>
              </p>
            )}
          </Card>
        )}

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

        {samp && (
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
        )}

        {helixCurves && (
          <Card title="نمایش سه‌بعدی نمایی مختلط" sub="e^((a+jb)t) = e^(at)·(cos bt + j sin bt)" tight>
            <Helix3D curves={helixCurves} height={400} labels={['t', 'Re', 'Im']} hint="تصویر منحنی روی دیوار پشتی همان cos و روی کف همان sin است" />
          </Card>
        )}
      </div>
    </div>
  )
}
