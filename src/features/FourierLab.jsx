import { useEffect, useMemo } from 'react'
import { useLab } from '../app/store.js'
import { Card, Section, Field, Chips, Toggle, Metric, Icon } from '../components/ui.jsx'
import Plot from '../components/AdvPlot.jsx'
import PhasorCanvas from '../components/PhasorCanvas.jsx'
import Helix3D from '../scene3d/Helix3D.jsx'
import { WAVES, waveById, buildWave, coefficients, synthesize, complexSynth, powerParseval, gibbsOvershoot, FILTERS, filterById, filterResponse, applyFilter, periodicWaveData } from '../engine/fourier.js'
import * as audio from '../engine/audio.js'
import { nfa, fa, num } from '../engine/format.js'

const KMAX = 64

const cplx = (re, im) => {
  const r = Math.abs(re) < 1e-9 ? 0 : re
  const i = Math.abs(im) < 1e-9 ? 0 : im
  if (!i) return num(r, 3)
  if (!r) return `${num(i, 3)}j`
  return `${num(r, 3)}${i < 0 ? '−' : '+'}${num(Math.abs(i), 3)}j`
}

export default function FourierLab() {
  const f = useLab(s => s.four)
  const patch = useLab(s => s.patch)
  const set = o => patch('four', o)
  const w = waveById(f.wave)
  const filt = filterById(f.filter)
  const fp = useMemo(() => ({ ...Object.fromEntries(filt.params.map(p => [p.k, p.def])), ...f.fparams }), [filt, f.fparams])

  const W = useMemo(() => buildWave(f), [f.wave, f.T, f.params, f.src])
  const coefs = useMemo(() => coefficients(W.f, W.T, KMAX, 2048), [W])
  const out = useMemo(() => (f.filter === 'none' ? null : applyFilter(coefs, W.T, f.filter, fp)), [coefs, W, f.filter, fp])

  const ts = useMemo(() => Array.from({ length: 721 }, (_, i) => (2 * W.T * i) / 720 - W.T * 0.5), [W.T])
  const truth = useMemo(() => ts.map(W.f), [ts, W])
  const approx = useMemo(() => synthesize(coefs, f.N, W.T, ts), [coefs, f.N, W.T, ts])
  const approxOut = useMemo(() => (out ? synthesize(out, f.N, W.T, ts) : null), [out, f.N, W.T, ts])

  const pv = useMemo(() => powerParseval(coefs, f.N), [coefs, f.N])
  const gibbs = useMemo(() => gibbsOvershoot(coefs, f.N, W.f, W.T), [coefs, f.N, W])

  const Kshow = Math.min(KMAX, Math.max(12, f.N + 4))
  const ks = useMemo(() => Array.from({ length: 2 * Kshow + 1 }, (_, i) => i - Kshow), [Kshow])
  const mag = c => Math.hypot(c.re, c.im)
  const specIn = useMemo(() => ks.map(k => mag(coefs[k + KMAX])), [ks, coefs])
  const specOut = useMemo(() => (out ? ks.map(k => mag(out[k + KMAX])) : null), [ks, out])
  const phase = useMemo(() => ks.map(k => (mag(coefs[k + KMAX]) > 1e-6 ? Math.atan2(coefs[k + KMAX].im, coefs[k + KMAX].re) : 0)), [ks, coefs])
  const peak = Math.max(...specIn, 1e-9)

  const spectrumSeries = useMemo(() => {
    const act = ks.filter(k => Math.abs(k) <= f.N)
    const ina = ks.filter(k => Math.abs(k) > f.N)
    const s = [
      { kind: 'stem', x: ina, y: ina.map(k => specIn[k + Kshow]), color: 't3', alpha: 0.4 },
      { kind: 'stem', x: act, y: act.map(k => specIn[k + Kshow]), color: 'hi', label: '|aₖ|' }
    ]
    if (specOut) {
      const o = ks.filter(k => Math.abs(k) <= f.N)
      s.push({ kind: 'stem', x: o, y: o.map(k => specOut[k + Kshow]), color: 'amber', hollow: true, label: '|bₖ|' })
      const xs = Array.from({ length: 401 }, (_, i) => -Kshow + (2 * Kshow * i) / 400)
      s.push({
        kind: 'line',
        x: xs,
        y: xs.map(k => {
          const [re, im] = filterResponse(f.filter, fp, k * ((2 * Math.PI) / W.T))
          return Math.hypot(re, im) * peak
        }),
        color: 'rose',
        dash: [5, 4],
        width: 1.5,
        label: '|H(jω)| (مقیاس‌شده)'
      })
    }
    return s
  }, [ks, specIn, specOut, f.N, Kshow, f.filter, fp, W.T, peak])

  const timeSeries = useMemo(() => {
    const s = [
      { kind: 'line', x: ts, y: truth, color: 't3', width: 1.4, alpha: 0.7, label: 'x(t)' },
      { kind: 'line', x: ts, y: approx, color: 'hi', width: 2.4, label: `x_N  (N=${f.N})` }
    ]
    if (approxOut) s.push({ kind: 'line', x: ts, y: approxOut, color: 'amber', width: 2.4, label: 'y(t)' })
    return s
  }, [ts, truth, approx, approxOut, f.N])

  const helix = useMemo(() => {
    const t = Array.from({ length: 500 }, (_, i) => (2 * W.T * i) / 499)
    const a = complexSynth(coefs, f.N, W.T, t)
    const curves = [{ t, re: a.re, im: a.im, color: 'hi' }]
    if (out) {
      const b = complexSynth(out, f.N, W.T, t)
      curves.push({ t, re: b.re, im: b.im, color: 'amber', ghost: true })
    }
    return curves
  }, [coefs, out, f.N, W.T])

  useEffect(() => {
    if (!f.sweep) return
    const id = setInterval(() => {
      const n = useLab.getState().four.N
      useLab.getState().patch('four', { N: n >= 40 ? 0 : n + 1 })
    }, 260)
    return () => clearInterval(id)
  }, [f.sweep])

  useEffect(() => {
    if (f.audio === 'off') {
      audio.stop()
      return
    }
    const src = f.audio === 'output' && out ? out : coefs
    const data = periodicWaveData(src, f.N)
    const dcIdx = KMAX
    audio.playPeriodic({ real: data.real, imag: data.imag, dc: src[dcIdx].re }, f.f0, 0.22)
  }, [f.audio, f.N, coefs, out, f.f0])

  useEffect(() => () => audio.stop(), [])

  const tableK = [0, 1, 2, 3, 4, 5]

  return (
    <div className="lab">
      <aside className="side">
        <Card title="شکل موج متناوب">
          <div className="chips">
            {WAVES.map(q => (
              <button key={q.id} className={`chip ${f.wave === q.id ? 'on' : ''}`} onClick={() => set({ wave: q.id, params: { d: 0.25 } })}>
                {q.name}
              </button>
            ))}
          </div>
          {w.custom && (
            <div className="mt">
              <Section>x(t) در یک دوره 0 ≤ t &lt; T</Section>
              <input className={`inp ${W.error ? 'bad' : ''}`} value={f.src} onChange={e => set({ src: e.target.value })} spellCheck={false} aria-label="عبارت یک دوره" />
              {W.error && <p className="err">{W.error}</p>}
            </div>
          )}
          {!w.fixedT && <Field label="دوره‌ی تناوب T" value={f.T} min={0.25} max={4} step={0.25} onChange={T => set({ T })} />}
          {w.params.map(p => (
            <Field key={p.k} label={p.label} value={f.params[p.k] ?? p.def} min={p.min} max={p.max} step={p.step} onChange={v => set({ params: { ...f.params, [p.k]: v } })} />
          ))}
          <p className="muted small">
            ω₀ = ۲π/T = <span className="math">{num((2 * Math.PI) / W.T, 3)}</span> rad/s
          </p>
        </Card>
        <Card title="تعداد هارمونیک‌ها">
          <Field label="N  (k از −N تا N)" value={f.N} min={0} max={60} step={1} onChange={N => set({ N, sweep: false })} fmt={v => fa(v)} />
          <Toggle checked={f.sweep} onChange={sweep => set({ sweep })}>
            افزایش خودکار N
          </Toggle>
        </Card>
        <Card title="عبور از سیستم LTI" sub="eᵏ → H(jω)·eᵏ">
          <Chips value={f.filter} onChange={filter => set({ filter, fparams: {} })} options={FILTERS.map(q => ({ value: q.id, label: q.name }))} />
          {filt.params.map(p => (
            <Field key={p.k} label={p.label} value={fp[p.k]} min={p.min} max={p.max} step={p.step} onChange={v => set({ fparams: { ...f.fparams, [p.k]: v } })} />
          ))}
        </Card>
        <Card title="شنیدن موج">
          <Field label="فرکانس پایه" value={f.f0} min={80} max={880} step={1} onChange={f0 => set({ f0 })} fmt={v => `${fa(v)} Hz`} />
          <div className="row">
            <button className={`btn ${f.audio === 'input' ? 'primary' : ''}`} disabled={!audio.audioSupported()} onClick={() => set({ audio: f.audio === 'input' ? 'off' : 'input' })}>
              <Icon name="speaker" size={15} />
              ورودی
            </button>
            {out && (
              <button className={`btn ${f.audio === 'output' ? 'warn' : ''}`} onClick={() => set({ audio: f.audio === 'output' ? 'off' : 'output' })}>
                <Icon name="speaker" size={15} />
                خروجی
              </button>
            )}
            {f.audio !== 'off' && (
              <button className="btn" onClick={() => set({ audio: 'off' })}>
                <Icon name="stop" size={14} />
              </button>
            )}
          </div>
          <p className="muted small mt">صدا با همین N هارمونیک ساخته می‌شود؛ N را عوض کن و رنگ صدا را بشنو.</p>
        </Card>
      </aside>

      <div className="stack">
        <Card title="سیگنال و تقریب جمع جزئی" sub={`x_N(t) = Σ aₖ e^(jkω₀t) ,  |k| ≤ ${fa(f.N)}`}>
          <Plot series={timeSeries} xRange={[-W.T * 0.5, W.T * 1.5]} height={290} xLabel="t" />
          <div className="metrics mt">
            <Metric label="توان گرفته‌شده (پارسوال)" mono>
              {nfa(pv.ratio * 100, 2)}٪
            </Metric>
            <Metric label="Σ|aₖ|² کل" mono>
              {nfa(pv.total, 4)}
            </Metric>
            <Metric label="پرش در ناپیوستگی" mono>
              {gibbs.jump ? nfa(gibbs.jump, 2) : 'ندارد'}
            </Metric>
            <Metric label="فراجهش گیبس" mono>
              {gibbs.jump ? `${nfa(gibbs.percent, 1)}٪` : '—'}
            </Metric>
          </div>
        </Card>

        <div className="grid2">
          <Card title="طیف دامنه‌ی ضرایب" sub="k = شماره‌ی هارمونیک">
            <Plot series={spectrumSeries} xRange={[-Kshow - 1, Kshow + 1]} height={250} xLabel="k" />
          </Card>
          <Card title="ضرایب مختلط">
            <table className="tbl">
              <thead>
                <tr>
                  <th>k</th>
                  <th>aₖ</th>
                  {out && <th>H(jkω₀)</th>}
                  {out && <th>bₖ = aₖH</th>}
                </tr>
              </thead>
              <tbody>
                {tableK.map(k => {
                  const a = coefs[k + KMAX]
                  const [hr, hi] = filterResponse(f.filter, fp, k * ((2 * Math.PI) / W.T))
                  const b = out && out[k + KMAX]
                  return (
                    <tr key={k}>
                      <td>{k}</td>
                      <td>{cplx(a.re, a.im)}</td>
                      {out && <td>{cplx(hr, hi)}</td>}
                      {out && <td>{cplx(b.re, b.im)}</td>}
                    </tr>
                  )
                })}
              </tbody>
            </table>
            <p className="muted small mt">برای سیگنال حقیقی a₋ₖ = aₖ* است، پس فقط k ≥ 0 نشان داده شد.</p>
          </Card>
        </div>

        <Card title="فازورهای چرخان" tight>
          <PhasorCanvas coefs={out && f.audio === 'output' ? out : coefs} N={f.N} T={W.T} height={340} />
        </Card>

        <Card title="نمای سه‌بعدی z(t) = Σ aₖ e^(jkω₀t)" tight>
          <Helix3D curves={helix} height={420} labels={['t', 'Re', 'Im']} hint="سایه‌ی منحنی روی دیوار پشتی همان شکل موج x_N(t) است" />
        </Card>
      </div>
    </div>
  )
}
