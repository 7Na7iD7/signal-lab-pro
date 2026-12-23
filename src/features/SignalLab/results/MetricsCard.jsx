import { Card, Metric, Badge } from '../../../components/ui.jsx'
import { nfa, fa, num } from '../../../engine/format.js'

export default function MetricsCard({ sig, dt, metrics, classify, params }) {
  return (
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
          <span className="math">{num((params.w * sig.scale) / (2 * Math.PI), 4)}</span> ←{' '}
          {metrics.periodic ? <Badge ok>گویا · متناوب</Badge> : <Badge ok={false}>غیرمتناوب</Badge>}
        </p>
      )}
      {!dt && ['sin', 'cos'].includes(sig.base) && (
        <p className="note mt">
          برای سینوسی پیوسته همواره T = ۲π/ω ={' '}
          <span className="math">{num((2 * Math.PI) / (params.w * sig.scale), 4)}</span>
        </p>
      )}
    </Card>
  )
}
