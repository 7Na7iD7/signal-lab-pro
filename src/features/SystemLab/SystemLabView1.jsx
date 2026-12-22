import { Card } from '../../components/ui.jsx'
import { Seg } from '../../components/ui.jsx'
import { Toggle } from '../../components/ui.jsx'
import { Section } from '../../components/ui.jsx'
import { Chips } from '../../components/ui.jsx'
import { Diagram } from './diagram.jsx'
import { VERDICT } from './diagram.jsx'
import { Badge } from '../../components/ui.jsx'
import { PROP_META } from '../../engine/systems.js'
import { Evidence } from './diagram.jsx'

export default function SystemLabView1({ sys, changeDomain, catalog, set, built, dt, v, res, sum }) {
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
