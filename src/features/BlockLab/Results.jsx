import { Card } from '../../components/ui.jsx'
import AdvPlot from '../../components/AdvPlot.jsx'
import BlockGraph from '../../components/BlockGraph.jsx'
import Chart3D from '../../scene3d/Chart3D/Chart3D.jsx'
import Topology from './Topology.jsx'
import DirectForm from './DirectForm.jsx'

export default function Results({ r, rl, topo, sign }) {
  return (
    <div className="pzr">
      <Card
        title={topo === 'direct' ? 'تحقق مستقیم (نوع II)' : 'نمودار بلوکی'}
        sub={topo === 'direct' ? 'انتگرال‌گیرها، ضرایب فیدبک (−aᵢ) و پیشرو (bᵢ)' : undefined}
      >
        <div className="bl-sc">
          {topo === 'nested' ? (
            r.graph && <BlockGraph g={r.graph} />
          ) : topo === 'direct' ? (
            !r.err && <DirectForm num={r.G.n} den={r.G.d} />
          ) : (
            <Topology topo={topo} sign={sign} />
          )}
        </div>
      </Card>
      {!r.err && (
        <Card title="پاسخ پله‌ی کل سیستم" sub={r.ys ? undefined : 'تابع تبدیل نامناسب است (درجه‌ی صورت از مخرج بیشتر)'}>
          {r.ys && (
            <AdvPlot
              xlabel="t (s)"
              ylabel="y(t)"
              xr={[0, r.ts.at(-1)]}
              layers={[{ x: r.ts, y: r.ys, color: 'green', kind: 'area', label: 'y(t)' }]}
              hlines={r.stable && r.dc != null ? [{ y: r.dc, label: 'مقدار نهایی' }] : []}
              resetKey={topo + r.stable}
              height={230}
            />
          )}
        </Card>
      )}
      {rl && (
        <Card
          title="مکان هندسی ریشه‌ها (سه‌بعدی)"
          sub="قطب‌های حلقه‌ی بسته وقتی بهره‌ی مسیر مستقیم K از ۰٫۰۲ تا ۲۰ می‌رود؛ عمق = log₁₀K ، نقطه‌های زرد = K=1 (حالت فعلی). عبور شاخه از محور jω یعنی ناپایدار شدن"
        >
          <Chart3D items={rl} labels={{ x: 'Re(s)', y: 'Im(s)', z: 'log₁₀K' }} height={440} />
        </Card>
      )}
    </div>
  )
}
