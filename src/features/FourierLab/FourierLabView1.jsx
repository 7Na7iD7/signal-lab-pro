import { Card } from '../../components/ui.jsx'
import { WAVES } from '../../engine/fourier.js'
import { Section } from '../../components/ui.jsx'
import { Field } from '../../components/ui.jsx'
import { num } from '../../engine/format.js'
import { fa } from '../../engine/format.js'
import { Toggle } from '../../components/ui.jsx'
import { Chips } from '../../components/ui.jsx'
import { FILTERS } from '../../engine/fourier.js'
import * as audio from '../../engine/audio.js'
import { Icon } from '../../components/ui.jsx'
import Plot from '../../components/AdvPlot.jsx'
import { Metric } from '../../components/ui.jsx'
import { nfa } from '../../engine/format.js'
import { KMAX } from './limits.jsx'
import { filterResponse } from '../../engine/fourier.js'
import { cplx } from './limits.jsx'
import PhasorCanvas from '../../components/PhasorCanvas.jsx'
import Helix3D from '../../scene3d/Helix3D.jsx'

export default function FourierLabView1({ f, set, w, W, filt, fp, out, timeSeries, pv, gibbs, spectrumSeries, Kshow, tableK, coefs, helix }) {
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
