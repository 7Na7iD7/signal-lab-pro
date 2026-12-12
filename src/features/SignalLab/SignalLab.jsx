import { useMemo } from 'react'
import { useLab } from '../../app/store.js'
import { Card, Section, Field, Seg, Chips, Toggle, Metric, Badge } from '../../components/ui.jsx'
import Plot from '../../components/AdvPlot.jsx'
import Helix3D from '../../scene3d/Helix3D.jsx'
import { BASES, baseById, defaultParams, buildSignal, sampleSignal, sampleComplex, signalMetrics, evenOddParts, aliasInfo, sampleHold, SIGNAL_PRESETS, CUSTOM_PRESETS } from '../../engine/signals.js'
import { nfa, fa, num } from '../../engine/format.js'
import { viewOf } from './viewOf.jsx'

export default function SignalLab() {
  const sig = useLab(s => s.sig)
  const patch = useLab(s => s.patch)
  const set = o => patch('sig', o)
  const dt = sig.domain === 'dt'
  const base = baseById(sig.base)
  const signal = useMemo(() => buildSignal(sig), [sig])
  const metrics = useMemo(() => (signal.error ? null : signalMetrics(signal)), [signal])
  const view = viewOf(dt)
  const params = { ...defaultParams(sig.base), ...sig.params }

  const data = useMemo(() => sampleSignal(signal, view[0], view[1], 1400), [signal, dt])
  const series = useMemo(() => {
    const out = []
    if (dt) {
      out.push({ kind: 'stem', x: data.x, y: data.y, color: 'hi', label: signal.complex ? 'Re' : 'x[n]' })
    } else {
      if (!signal.complex || true) out.push({ kind: 'line', x: data.x, y: data.y, color: 'hi', width: 2.2, label: signal.complex ? 'Re' : 'x(t)' })
      if (signal.impulses.length) out.push({ kind: 'impulse', x: signal.impulses.map(i => i.t), y: signal.impulses.map(i => i.w), color: 'amber', label: 'δ' })
    }
    return out
  }, [data, signal, dt])

  const cplx = useMemo(() => {
    if (!signal.complex || dt) return null
    const c = sampleComplex(signal, -6, 6, 600)
    return c
  }, [signal, dt])

  const cseries = useMemo(() => {
    if (!cplx) return series
    const mag = cplx.t.map((_, i) => Math.hypot(cplx.re[i], cplx.im[i]))
    return [
      { kind: 'line', x: cplx.t, y: cplx.re, color: 'hi', label: 'Re' },
      { kind: 'line', x: cplx.t, y: cplx.im, color: 'amber', label: 'Im' },
      { kind: 'line', x: cplx.t, y: mag, color: 'violet', dash: [5, 4], width: 1.4, label: '|x|' }
    ]
  }, [cplx, series])

  const helixCurves = useMemo(() => {
    if (!cplx) return null
    const c = sampleComplex(signal, -4, 4, 500)
    return [{ t: c.t, re: c.re, im: c.im, color: 'hi' }]
  }, [cplx, signal])

  const eo = useMemo(() => (sig.evenOdd && !signal.error ? evenOddParts(signal, view[0], view[1], dt ? Math.round(view[1] - view[0]) + 1 : 800) : null), [sig.evenOdd, signal, dt])
  const eoPlots = useMemo(() => {
    if (!eo) return null
    const x = dt ? eo.x.map(Math.round) : eo.x
    const kind = dt ? 'stem' : 'line'
    return { even: [{ kind, x, y: eo.even, color: 'green', label: 'xₑ' }], odd: [{ kind, x, y: eo.odd, color: 'violet', label: 'xₒ' }] }
  }, [eo, dt])

  const samp = useMemo(() => {
    if (!sig.sampling || dt || signal.error) return null
    return sampleHold(signal, sig.Ts, view[0], view[1])
  }, [sig.sampling, sig.Ts, signal, dt])

  const alias = useMemo(() => {
    if (!sig.sampling || dt) return null
    if (!['sin', 'cos', 'sinstep'].includes(sig.base)) return null
    return aliasInfo(params.w * sig.scale, sig.Ts)
  }, [sig.sampling, sig.Ts, sig.base, params.w, sig.scale, dt])

  const list = BASES.filter(b => !(dt && b.complex) || true)
  const classify = metrics
    ? Number.isFinite(metrics.energy)
      ? 'سیگنال انرژی'
      : Number.isFinite(metrics.power)
        ? 'سیگنال توان'
        : 'نه انرژی نه توان'
    : '—'

  const changeDomain = d => {
    if (d === sig.domain) return
    const patchObj = { domain: d }
    if (d === 'dt') {
      patchObj.t0 = Math.round(sig.t0)
      if (sig.base === 'custom') patchObj.src = 'cos(2*n)'
      if (sig.base === 'cexp') patchObj.base = 'cos'
    } else if (sig.base === 'custom') patchObj.src = '2*delta(t) + delta(t-1) - 3*delta(t+2)'
    set(patchObj)
  }

  return (
    <div className="lab">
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
