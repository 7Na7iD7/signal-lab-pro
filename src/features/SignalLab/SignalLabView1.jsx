import { Card } from '../../components/ui.jsx'
import { Seg } from '../../components/ui.jsx'
import { Section } from '../../components/ui.jsx'
import { Chips } from '../../components/ui.jsx'
import { defaultParams } from '../../engine/signals.js'
import { CUSTOM_PRESETS } from '../../engine/signals.js'
import { Field } from '../../components/ui.jsx'
import { Toggle } from '../../components/ui.jsx'
import { SIGNAL_PRESETS } from '../../engine/signals.js'

export default function SignalLabView1({ sig, changeDomain, set, list, dt, base, signal, params }) {
  return (
    <aside className="side">
        <Card title="نوع و دامنه">
          <Seg
            value={sig.domain}
            onChange={changeDomain}
            options={[
              { value: 'ct', label: 'پیوسته x(t)' },
              { value: 'dt', label: 'گسسته x[n]' }
            ]}
          />
          <div className="mt">
            <Section>سیگنال پایه</Section>
            <Chips
              value={sig.base}
              onChange={b => set({ base: b, params: defaultParams(b) })}
              options={list.filter(b => !(dt && b.complex)).map(b => ({ value: b.id, label: b.name }))}
            />
          </div>
        </Card>
        <Card title="تبدیل‌ها" sub="A · x( σ ( t − t₀ ) )">
          {base.custom ? (
            <>
              <input
                className={`inp ${signal.error ? 'bad' : ''}`}
                value={sig.src}
                onChange={e => set({ src: e.target.value })}
                spellCheck={false}
                aria-label="عبارت سیگنال"
              />
              {signal.error && <p className="err">{signal.error}</p>}
              <div className="chips mt">
                {CUSTOM_PRESETS.filter(p => (dt ? p.src.includes('n)') && !p.src.includes('delta(t') : !p.src.includes('2*n'))).map(p => (
                  <button key={p.src} className="chip mono" onClick={() => set({ src: p.src })}>
                    {p.src.length > 28 ? p.src.slice(0, 26) + '…' : p.src}
                  </button>
                ))}
              </div>
              <p className="muted small mt">
                از u()، p()، r()، delta()، sin، cos، exp، abs و … استفاده کن. متغیر {dt ? 'n' : 't'}. ضرب ضمنی (مثل 2t) هم کار می‌کند.
              </p>
              <Field label="ضریب دامنه A" value={sig.A} min={-3} max={3} step={0.25} onChange={A => set({ A })} />
            </>
          ) : (
            <>
              <Field label="دامنه A" value={sig.A} min={-3} max={3} step={0.25} onChange={A => set({ A })} />
              <Field
                label={dt ? 'تأخیر n₀ (مثبت = تأخیر)' : 'تأخیر t₀ (مثبت = تأخیر)'}
                value={dt ? Math.round(sig.t0) : sig.t0}
                min={-6}
                max={6}
                step={dt ? 1 : 0.25}
                onChange={t0 => set({ t0 })}
              />
              <Field label="مقیاس زمان |σ|" value={sig.scale} min={0.25} max={4} step={0.25} onChange={scale => set({ scale })} />
              <Toggle checked={sig.flip} onChange={flip => set({ flip })}>
                وارونگی زمان ( t ← −t )
              </Toggle>
              {base.params.map(p => (
                <Field key={p.k} label={p.label} value={params[p.k]} min={p.min} max={p.max} step={p.step} onChange={v => set({ params: { ...sig.params, [p.k]: v } })} />
              ))}
            </>
          )}
        </Card>
        <Card title="نمونه‌های جزوه">
          <div className="chips">
            {SIGNAL_PRESETS.map(p => (
              <button
                key={p.name}
                className="chip mono"
                onClick={() =>
                  set({
                    domain: 'ct',
                    base: p.base,
                    A: p.A,
                    t0: p.t0,
                    flip: p.flip,
                    scale: p.scale,
                    params: { ...defaultParams(p.base), ...(p.params || {}) }
                  })
                }
              >
                {p.name}
              </button>
            ))}
            <button className="chip" onClick={() => set({ domain: 'ct', base: 'custom', src: CUSTOM_PRESETS[0].src, A: 1 })}>
              ضربه‌ها
            </button>
            <button className="chip" onClick={() => set({ domain: 'ct', base: 'custom', src: CUSTOM_PRESETS[2].src, A: 1 })}>
              ترکیب پله‌ها
            </button>
          </div>
        </Card>
        <Card title="ابزارها">
          <Toggle checked={sig.evenOdd} onChange={evenOdd => set({ evenOdd })}>
            تجزیه به بخش زوج و فرد
          </Toggle>
          {!dt && (
            <>
              <Toggle checked={sig.sampling} onChange={sampling => set({ sampling })}>
                نمونه‌برداری (A/D) و بازسازی (D/A)
              </Toggle>
              {sig.sampling && <Field label="دوره‌ی نمونه‌برداری Tₛ" value={sig.Ts} min={0.05} max={1.5} step={0.05} onChange={Ts => set({ Ts })} />}
            </>
          )}
        </Card>
      </aside>
  )
}
