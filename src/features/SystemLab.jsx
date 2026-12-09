import { useMemo, useDeferredValue } from 'react'
import { useLab } from '../app/store.js'
import { Card, Section, Seg, Toggle, Badge, Chips } from '../components/ui.jsx'
import Plot from '../components/AdvPlot.jsx'
import { CT_SYSTEMS, DT_SYSTEMS, analyze, customSystem, series as serial, parallel, PROP_META, summary } from '../engine/systems.js'
import { nfa } from '../engine/format.js'
import BlockGraph from '../components/BlockGraph.jsx'
import { buildGraph, rhs } from '../engine/blockgraph.js'
import { ExprError } from '../engine/expr.js'

function Diagram({ kind, a, b, dt }) {
  const graph = useMemo(() => buildGraph(b ? kind : 'single', [rhs(a), b && rhs(b)], dt), [kind, a, b, dt])
  if (graph) return <div className="bl-sc"><BlockGraph g={graph} /></div>
  const X = dt ? 'x[n]' : 'x(t)'
  const Y = dt ? 'y[n]' : 'y(t)'
  const short = s => (s.length > 16 ? s.slice(0, 15) + '…' : s)
  const Arrow = ({ x1, y1, x2, y2 }) => (
    <g>
      <path className="ln" d={`M${x1} ${y1}L${x2} ${y2}`} />
      <path className="ar" d={`M${x2} ${y2}l-8 -4v8z`} />
    </g>
  )
  if (!b) {
    return (
      <svg className="diagram" viewBox="0 0 520 90" role="img" aria-label="نمودار بلوکی">
        <text x="10" y="50">{X}</text>
        <Arrow x1={60} y1={45} x2={150} y2={45} />
        <rect className="bx" x="150" y="20" width="220" height="50" rx="10" />
        <text x="260" y="50" style={{ textAnchor: 'middle' }}>{short(a)}</text>
        <Arrow x1={370} y1={45} x2={455} y2={45} />
        <text x="462" y="50">{Y}</text>
      </svg>
    )
  }
  if (kind === 'series') {
    return (
      <svg className="diagram" viewBox="0 0 640 90" role="img" aria-label="اتصال سری">
        <text x="6" y="50">{X}</text>
        <Arrow x1={50} y1={45} x2={100} y2={45} />
        <rect className="bx" x="100" y="20" width="190" height="50" rx="10" />
        <text x="195" y="50" style={{ textAnchor: 'middle' }}>{short(a)}</text>
        <Arrow x1={290} y1={45} x2={340} y2={45} />
        <rect className="bx" x="340" y="20" width="190" height="50" rx="10" />
        <text x="435" y="50" style={{ textAnchor: 'middle' }}>{short(b)}</text>
        <Arrow x1={530} y1={45} x2={580} y2={45} />
        <text x="586" y="50">{Y}</text>
      </svg>
    )
  }
  return (
    <svg className="diagram" viewBox="0 0 560 150" role="img" aria-label="اتصال موازی">
      <text x="6" y="80">{X}</text>
      <path className="ln" d="M50 75H90M90 35V115M90 35H130M90 115H130" />
      <rect className="bx" x="130" y="12" width="190" height="46" rx="10" />
      <text x="225" y="40" style={{ textAnchor: 'middle' }}>{short(a)}</text>
      <rect className="bx" x="130" y="92" width="190" height="46" rx="10" />
      <text x="225" y="120" style={{ textAnchor: 'middle' }}>{short(b)}</text>
      <path className="ln" d="M320 35H380M320 115H380M380 35V115" />
      <circle className="bx" cx="410" cy="75" r="20" />
      <text x="410" y="80" style={{ textAnchor: 'middle' }}>Σ</text>
      <Arrow x1={380} y1={75} x2={390} y2={75} />
      <Arrow x1={430} y1={75} x2={490} y2={75} />
      <text x="496" y="80">{Y}</text>
    </svg>
  )
}

function Evidence({ propId, res, dt }) {
  const r = res[propId]
  const ev = r && r.evidence
  const range = dt ? [-12, 12] : [-6, 6]
  const grid = useMemo(() => {
    if (dt) return Array.from({ length: 25 }, (_, i) => i - 12)
    return Array.from({ length: 481 }, (_, i) => -6 + (12 * i) / 480)
  }, [dt])
  if (!ev) return <p className="muted">برای این ویژگی نمونه‌ی نمایشی وجود ندارد.</p>
  const kind = dt ? 'stem' : 'line'
  const mk = (f, color, label, extra = {}) => ({ kind, x: grid, y: grid.map(f), color, label, ...extra })
  let top
  if (propId === 'additive') {
    top = [mk(ev.x1, 'hi', 'x₁'), mk(ev.x2, 'amber', 'x₂'), mk(ev.input, 'violet', 'x₁+x₂', { dash: dt ? undefined : [5, 4] })]
  } else if (propId === 'stable') {
    top = [mk(ev.input, 'hi', 'x (کراندار)')]
  } else {
    top = [mk(ev.x || ev.input, 'hi', 'x'), ...(ev.input && ev.x ? [mk(ev.input, 'amber', 'x تغییریافته', { dash: dt ? undefined : [5, 4] })] : [])]
  }
  const bottom =
    propId === 'stable'
      ? [mk(ev.y, 'rose', 'y')]
      : [mk(ev.a, 'hi', ev.labelA), mk(ev.b, 'amber', ev.labelB, { dash: dt ? undefined : [6, 4], width: 2.4 })]
  const vl = ev.t0 !== undefined && (propId === 'memoryless' || propId === 'causal') ? [{ x: ev.t0, color: 'rose' }] : []
  return (
    <div className="grid2">
      <div>
        <p className="muted small">ورودی‌های آزمون</p>
        <Plot series={top} xRange={range} height={210} vlines={vl} />
      </div>
      <div>
        <p className="muted small">خروجی‌ها {r.diff !== undefined && `· بیشینه‌ی اختلاف ${nfa(r.diff, 4)}`}</p>
        <Plot series={bottom} xRange={range} height={210} vlines={vl} />
      </div>
    </div>
  )
}

const VERDICT = [
  ['linear', 'خطی', 'غیرخطی'],
  ['timeInvariant', 'تغییرناپذیر با زمان', 'متغیر با زمان'],
  ['memoryless', 'بی‌حافظه', 'دارای حافظه'],
  ['causal', 'علّی', 'غیرعلّی'],
  ['stable', 'پایدار', 'ناپایدار']
]

export default function SystemLab() {
  const sys = useLab(s => s.sys)
  const patch = useLab(s => s.patch)
  const set = o => patch('sys', o)
  const dt = sys.domain === 'dt'
  const catalog = dt ? DT_SYSTEMS : CT_SYSTEMS
  const deferred = useDeferredValue(sys.custom)

  const built = useMemo(() => {
    try {
      let a
      if (sys.useCustom) {
        if (!deferred.trim()) return { error: 'رابطه‌ی سیستم را بنویس' }
        a = customSystem(deferred, sys.domain)
      } else a = catalog.find(s => s.id === sys.id) || catalog[0]
      let b = null
      let full = a
      if (sys.connect) {
        b = catalog.find(s => s.id === sys.other) || catalog[0]
        full = sys.kind === 'series' ? serial(a, b) : parallel(a, b)
      }
      return { a, b, full }
    } catch (e) {
      return { error: e instanceof ExprError ? e.message : 'رابطه نامعتبر است' }
    }
  }, [sys.useCustom, deferred, sys.domain, sys.id, sys.connect, sys.kind, sys.other, catalog])

  const res = useMemo(() => {
    if (built.error) return null
    try {
      return analyze(built.full)
    } catch {
      return null
    }
  }, [built])

  const sum = res ? summary(res) : null
  const v = dt ? 'n' : 't'

  const changeDomain = d => {
    const list = d === 'dt' ? DT_SYSTEMS : CT_SYSTEMS
    set({ domain: d, id: list[0].id, other: list[Math.min(1, list.length - 1)].id, custom: d === 'dt' ? '2*x(n-1) + x(n)^2' : '', useCustom: false })
  }

  return (
    <div className="lab">
      <aside className="side">
        <Card title="دامنه">
          <Seg
            value={sys.domain}
            onChange={changeDomain}
            options={[
              { value: 'ct', label: 'پیوسته' },
              { value: 'dt', label: 'گسسته' }
            ]}
          />
        </Card>
        <Card title="سیستم‌های جزوه">
          <div className="chips">
            {catalog.map(s => (
              <button key={s.id} className={`chip mono ${!sys.useCustom && sys.id === s.id ? 'on' : ''}`} onClick={() => set({ id: s.id, useCustom: false })}>
                {s.name}
              </button>
            ))}
          </div>
        </Card>
        <Card title="رابطه‌ی دلخواه">
          <input
            className={`inp ${sys.useCustom && built.error ? 'bad' : ''}`}
            value={sys.custom}
            placeholder={dt ? 'x(n) + 0.5*x(n-1)' : '2*x(t-1) + sin(t)'}
            onChange={e => set({ custom: e.target.value, useCustom: true })}
            spellCheck={false}
            aria-label="رابطه‌ی سیستم"
          />
          {sys.useCustom && built.error && <p className="err">{built.error}</p>}
          <p className="muted small mt">
            ورودی را با x({v}) بنویس؛ {dt ? 'sx(n) جمع‌کننده است' : 'dx(t) مشتق و ix(t) انتگرال است'}. مثال: x({v}−1), x({v})^2, {v}*x({v}).
          </p>
        </Card>
        <Card title="اتصال دو سیستم">
          <Toggle checked={sys.connect} onChange={connect => set({ connect })}>
            ترکیب با سیستم دوم
          </Toggle>
          {sys.connect && (
            <>
              <Seg
                value={sys.kind}
                onChange={kind => set({ kind })}
                options={[
                  { value: 'series', label: 'سری (آبشاری)' },
                  { value: 'parallel', label: 'موازی' }
                ]}
              />
              <div className="mt">
                <Section>سیستم دوم</Section>
                <Chips value={sys.other} onChange={other => set({ other })} mono options={catalog.map(s => ({ value: s.id, label: s.name }))} />
              </div>
            </>
          )}
        </Card>
      </aside>

      <div className="stack">
        <Card title="نمودار بلوکی">
          {built.error ? <p className="muted">—</p> : <Diagram kind={sys.kind} a={built.a.name} b={built.b && built.b.name} dt={dt} />}
        </Card>

        {res && sum && (
          <>
            <Card title="نتیجه" sub="آزمون عددی روی چندین ورودی تصادفی">
              <div className="verdict">
                {VERDICT.map(([k, yes, no]) => (
                  <Badge key={k} ok={sum[k]}>
                    {sum[k] ? yes : no}
                  </Badge>
                ))}
                {sum.lti && <span className="badge info">LTI — با پاسخ ضربه کامل توصیف می‌شود</span>}
              </div>
              <p className="note mt">
                {sum.lti
                  ? 'خطی و تغییرناپذیر با زمان است؛ پس خروجی برابر کانولوشن ورودی با پاسخ ضربه است. در بخش کانولوشن و سری فوریه ادامه بده.'
                  : !sum.linear
                    ? 'اصل جمع آثار برقرار نیست؛ پس نمی‌توان با پاسخ ضربه سیستم را توصیف کرد.'
                    : 'خطی است ولی تغییرناپذیر با زمان نیست؛ پاسخ ضربه به لحظه‌ی اعمال ضربه وابسته است.'}
              </p>
            </Card>

            <Card title="آزمون خواص" sub="یکی را انتخاب کن تا مثال نقض یا تأیید را ببینی">
              <div className="props">
                {PROP_META.map(p => {
                  const r = res[p.id]
                  return (
                    <button key={p.id} className={`prop ${sys.prop === p.id ? 'sel' : ''}`} onClick={() => set({ prop: p.id })}>
                      <h4>
                        {p.title}
                        <Badge ok={r.ok}>{r.ok ? 'برقرار' : 'نقض'}</Badge>
                      </h4>
                      <span className="rule">{p.rule}</span>
                    </button>
                  )
                })}
              </div>
            </Card>

            <Card title={`شاهد عددی · ${PROP_META.find(p => p.id === sys.prop).title}`}>
              <Evidence propId={sys.prop} res={res} dt={dt} />
              <p className="note mt">
                {sys.prop === 'additive' && (res.additive.ok ? 'دو منحنی کاملاً روی هم افتاده‌اند: T[x₁+x₂] = y₁+y₂.' : 'دو منحنی بر هم منطبق نیستند؛ جمع‌پذیری نقض می‌شود.')}
                {sys.prop === 'homogeneous' && (res.homogeneous.ok ? 'مقیاس‌دادن ورودی، خروجی را همان‌قدر مقیاس می‌دهد.' : 'T[k·x] با k·y برابر نیست؛ همگنی نقض می‌شود (مثلاً ثابت جمع‌شده).')}
                {sys.prop === 'timeInvariant' && (res.timeInvariant.ok ? 'پاسخ به ورودی جابه‌جاشده همان پاسخ جابه‌جاشده است.' : 'پاسخ به x(t−t₀) با y(t−t₀) فرق دارد؛ سیستم با زمان تغییر می‌کند.')}
                {sys.prop === 'memoryless' && (res.memoryless.ok ? 'با تغییر ورودی در لحظه‌های دیگر، خروجی در خط قرمز تغییر نکرد.' : 'خروجی در خط قرمز با تغییر ورودی در لحظه‌های دیگر عوض شد؛ سیستم حافظه دارد.')}
                {sys.prop === 'causal' && (res.causal.ok ? 'تغییر ورودی بعد از خط قرمز، خروجی را قبل از آن تغییر نداد.' : 'تغییر ورودی در آینده خروجی گذشته را عوض کرد؛ سیستم غیرعلّی است.')}
                {sys.prop === 'stable' && (res.stable.ok ? 'برای ورودی‌های کراندار آزموده‌شده خروجی کراندار ماند.' : 'یک ورودی کراندار خروجی بی‌کران ساخت؛ سیستم BIBO پایدار نیست.')}
              </p>
            </Card>
          </>
        )}
        {!res && !built.error && <Card>تحلیل انجام نشد.</Card>}
      </div>
    </div>
  )
}
