import { Card } from '../../components/ui.jsx'
import AdvPlot from '../../components/AdvPlot.jsx'
import Tex from '../../components/Tex.jsx'

const idx = a => a.map((_, i) => i)
function Badge({ d }) {
  return (
    <p className="pzs" style={{ color: d < 1e-9 ? 'var(--green)' : 'var(--rose)' }}>
      {d < 1e-9 ? '✓ دو طرف دقیقاً برابرند' : `اختلاف: ${d.toExponential(2)}`}
    </p>
  )
}
export default function SequenceResults({ r, s }) {
  return (
    <div className="pzr">
      <Card
        title="روش اول: جمع پاسخ‌های شیفت‌یافته"
        sub="هر x[k] یک نسخه‌ی شیفت‌یافته و مقیاس‌شده‌ی h می‌سازد؛ مجموعشان y[n] است"
      >
        <Tex>{String.raw`y[n]=\sum_k x[k]\,h[n-k]=x[0]h[n]+x[1]h[n-1]+\cdots`}</Tex>
        <AdvPlot
          xlabel="n"
          height={220}
          layers={[
            ...r.x
              .map((v, k) =>
                v
                  ? {
                      x: r.h1.map((_, j) => k + j),
                      y: r.h1.map(q => q * v),
                      color: ['hi', 'rose', 'green', 'violet', 'amber'][k % 5],
                      kind: 'dots',
                      r: 5,
                      label: `x[${k}]·h[n−${k}]`
                    }
                  : null
              )
              .filter(Boolean),
            { x: idx(r.xh), y: r.xh, color: 'amber', kind: 'stem', label: 'مجموع y[n]' }
          ]}
          resetKey={`m1${s.x}${s.h1}`}
        />
      </Card>
      <Card title="جابه‌جایی">
        <Tex>{String.raw`x[n]*h_1[n]=h_1[n]*x[n]`}</Tex>
        <AdvPlot
          xlabel="n"
          height={200}
          layers={[
            { x: idx(r.xh), y: r.xh, color: 'amber', kind: 'stem', label: 'x∗h₁' },
            { x: idx(r.hx), y: r.hx, color: 'hi', kind: 'dots', r: 6, label: 'h₁∗x' }
          ]}
          resetKey="c1"
        />
        <Badge d={r.d1} />
      </Card>
      <Card title="توزیع‌پذیری">
        <Tex>{String.raw`x*(h_1+h_2)=x*h_1+x*h_2`}</Tex>
        <AdvPlot
          xlabel="n"
          height={200}
          layers={[
            { x: idx(r.l), y: r.l, color: 'amber', kind: 'stem', label: 'x∗(h₁+h₂)' },
            { x: idx(r.rr), y: r.rr, color: 'hi', kind: 'dots', r: 6, label: 'x∗h₁ + x∗h₂' }
          ]}
          resetKey="c2"
        />
        <Badge d={r.d2} />
      </Card>
    </div>
  )
}
