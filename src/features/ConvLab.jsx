import { useEffect, useMemo, useRef } from 'react'
import { useLab } from '../app/store.js'
import { Card, Section, Field, Seg, Toggle, Metric, Badge, Icon } from '../components/ui.jsx'
import Plot from '../components/AdvPlot.jsx'
import ConvScene3D from '../scene3d/ConvScene3D.jsx'
import { DT_PRESETS, CT_PRESETS, convFramesDT, convSeriesDT, convCT, convFrameCT, ctSignalFrom, product3D } from '../engine/convolution.js'
import { compileSignal } from '../engine/expr.js'
import { nfa, fa, num } from '../engine/format.js'

const defaults = p => Object.fromEntries(p.params.map(q => [q.k, q.def]))

function useSignals(c) {
  return useMemo(() => {
    const dt = c.mode === 'dt'
    const list = dt ? DT_PRESETS : CT_PRESETS
    const preset = list.find(p => p.id === c.preset) || list[0]
    const params = { ...defaults(preset), ...c.params }
    try {
      if (c.custom) {
        if (dt) {
          const a = compileSignal(c.cx, 'dt', {}, []).make({})
          const b = compileSignal(c.ch, 'dt', {}, []).make({})
          return { dt, preset, params, fx: a, fh: b, view: [-4, 20], closed: null, error: null }
        }
        const sx = ctSignalFrom(c.cx)
        const sh = ctSignalFrom(c.ch)
        return { dt, preset, params, sx, sh, view: [-2, 8], closed: null, error: null }
      }
      if (dt) return { dt, preset, params, fx: preset.x(params), fh: preset.h(params), view: preset.view, closed: preset.closed(params), error: null }
      return { dt, preset, params, sx: ctSignalFrom(preset.x(params)), sh: ctSignalFrom(preset.h(params)), view: preset.view, closed: preset.closed(params), error: null }
    } catch (e) {
      return { dt, preset, params, error: e.message || 'عبارت نامعتبر است', view: preset.view }
    }
  }, [c.mode, c.preset, c.params, c.custom, c.cx, c.ch])
}

export default function ConvLab() {
  const c = useLab(s => s.conv)
  const patch = useLab(s => s.patch)
  const set = o => patch('conv', o)
  const S = useSignals(c)
  const dt = c.mode === 'dt'
  const [lo, hi] = S.view
  const list = dt ? DT_PRESETS : CT_PRESETS
  const cur = dt ? c.n : c.t

  const stateRef = useRef({})
  stateRef.current = { c, lo, hi, dt }
  useEffect(() => {
    if (!c.playing) return
    let raf = 0
    let last = performance.now()
    let acc = 0
    const loop = now => {
      const { c: cc, lo: a, hi: b, dt: isDt } = stateRef.current
      const d = (now - last) / 1000
      last = now
      if (isDt) {
        acc += d * cc.speed * 2
        if (acc >= 1) {
          acc = 0
          const nx = cc.n + 1 > b ? a : cc.n + 1
          useLab.getState().patch('conv', { n: nx })
        }
      } else {
        const span = b - a
        let t = cc.t + d * cc.speed * (span / 9)
        if (t > b) t = a
        useLab.getState().patch('conv', { t })
      }
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [c.playing, c.mode])

  useEffect(() => {
    const onKey = e => {
      if (e.code !== 'Space' || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return
      if (useLab.getState().tab !== 'conv') return
      e.preventDefault()
      useLab.getState().patch('conv', { playing: !useLab.getState().conv.playing })
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const kLo = lo - 20
  const kHi = hi + 20

  const full = useMemo(() => {
    if (S.error) return null
    if (dt) return convSeriesDT(S.fx, S.fh, lo, hi, kLo, kHi)
    return convCT(S.sx, S.sh, lo - 1, hi + 1, 0.01)
  }, [S, dt, lo, hi])

  const frame = useMemo(() => {
    if (S.error) return null
    if (dt) return convFramesDT(S.fx, S.fh, Math.round(c.n), lo - 2, hi + 2)
    return convFrameCT(S.sx, S.sh, c.t, lo - 1, hi + 1, 900)
  }, [S, dt, c.n, c.t, lo, hi])

  const check = useMemo(() => {
    if (!S.closed || !full) return null
    let worst = 0
    if (dt) full.n.forEach((n, i) => (worst = Math.max(worst, Math.abs(full.y[i] - S.closed.f(n)))))
    else full.t.forEach((t, i) => (t >= lo && t <= hi && (worst = Math.max(worst, Math.abs(full.y[i] - S.closed.f(t))))))
    return worst
  }, [S, full, dt, lo, hi])

  const data3d = useMemo(() => {
    if (S.error || !c.show3d) return null
    if (dt) {
      const ks = []
      for (let k = lo; k <= hi; k++) ks.push(k)
      const z = ks.map(n => Float32Array.from(ks.map(k => S.fx(k) * S.fh(n - k))))
      const y = z.map(row => row.reduce((s, v) => s + v, 0))
      return { mode: 'dt', tau: ks, t: ks, z, y }
    }
    const N = 72
    const p = product3D(S.sx, S.sh, lo, hi, N)
    const dtau = (hi - lo) / (N - 1)
    const y = p.z.map(row => {
      let s = 0
      for (let i = 0; i < N; i++) s += row[i]
      return s * dtau
    })
    return { mode: 'ct', tau: p.tau, t: p.t, z: p.z, y }
  }, [S, c.show3d, dt, lo, hi])

  const cursorIndex = dt ? Math.round(c.n) - lo : ((c.t - lo) / (hi - lo)) * 71

  const plotA = useMemo(() => {
    if (!frame) return []
    if (dt) {
      return [
        { kind: 'stem', x: frame.k, y: frame.x, color: 'hi', label: 'x[k]' },
        { kind: 'stem', x: frame.k, y: frame.h, color: 'amber', hollow: true, label: `h[${Math.round(c.n)}−k]` }
      ]
    }
    return [
      { kind: 'line', x: frame.tau, y: frame.x, color: 'hi', width: 2.2, label: 'x(τ)' },
      { kind: 'line', x: frame.tau, y: frame.h, color: 'amber', width: 2.2, label: 'h(t−τ)' },
      ...(S.sx.impulses.length ? [{ kind: 'impulse', x: S.sx.impulses.map(i => i.t), y: S.sx.impulses.map(i => i.w), color: 'hi' }] : [])
    ]
  }, [frame, dt, c.n, S])

  const plotB = useMemo(() => {
    if (!frame) return []
    if (dt) return [{ kind: 'stem', x: frame.k, y: frame.prod, color: 'green', label: 'x[k]·h[n−k]' }]
    return [
      { kind: 'area', x: frame.tau, y: frame.prod, color: 'green', alpha: 0.35 },
      { kind: 'line', x: frame.tau, y: frame.prod, color: 'green', width: 2, label: 'x(τ)h(t−τ)' }
    ]
  }, [frame, dt])

  const plotC = useMemo(() => {
    if (!full) return []
    if (dt) {
      const n = Math.round(c.n)
      const past = { x: [], y: [] }
      const fut = { x: [], y: [] }
      full.n.forEach((v, i) => {
        const tgt = v <= n ? past : fut
        tgt.x.push(v)
        tgt.y.push(full.y[i])
      })
      const out = [
        { kind: 'stem', x: fut.x, y: fut.y, color: 't3', alpha: 0.35 },
        { kind: 'stem', x: past.x, y: past.y, color: 'rose', label: 'y[n]' }
      ]
      if (S.closed) out.push({ kind: 'dots', x: full.n, y: full.n.map(S.closed.f), color: 'amber', r: 2, label: 'فرمول بسته' })
      return out
    }
    const idx = full.t.findIndex(t => t >= c.t)
    const cut = idx < 0 ? full.t.length : idx
    const out = [
      { kind: 'line', x: full.t, y: full.y, color: 't3', alpha: 0.35, width: 1.6 },
      { kind: 'line', x: full.t.slice(0, cut), y: full.y.slice(0, cut), color: 'rose', width: 2.6, label: 'y(t)' }
    ]
    if (S.closed) {
      const xs = full.t.filter((_, i) => i % 6 === 0)
      out.push({ kind: 'line', x: xs, y: xs.map(S.closed.f), color: 'amber', dash: [5, 5], width: 1.6, label: 'فرمول بسته' })
    }
    if (full.impulses.length) out.push({ kind: 'impulse', x: full.impulses.map(i => i.t), y: full.impulses.map(i => i.w), color: 'rose' })
    return out
  }, [full, dt, c.n, c.t, S])

  const terms = useMemo(() => {
    if (!dt || !frame) return null
    const t = []
    frame.k.forEach((k, i) => {
      if (Math.abs(frame.prod[i]) > 1e-12) t.push({ k, a: frame.x[i], b: frame.h[i], p: frame.prod[i] })
    })
    return t
  }, [frame, dt])

  const activePiece = S.closed && S.closed.piece ? S.closed.piece(dt ? Math.round(c.n) : c.t) : -1
  const yNow = frame ? (dt ? frame.sum : frame.area) : 0

  const switchMode = m => {
    const l = m === 'dt' ? DT_PRESETS : CT_PRESETS
    set({
      mode: m,
      preset: l[0].id,
      params: defaults(l[0]),
      playing: false,
      custom: false,
      n: 3,
      t: 2,
      cx: m === 'dt' ? 'u(n) - u(n-4)' : 'u(t) - u(t-2)',
      ch: m === 'dt' ? '0.8^n * u(n)' : 'exp(-t) * u(t)'
    })
  }

  return (
    <div className="lab">
      <aside className="side">
        <Card title="حالت">
          <Seg
            value={c.mode}
            onChange={switchMode}
            options={[
              { value: 'dt', label: 'گسسته  Σ' },
              { value: 'ct', label: 'پیوسته  ∫' }
            ]}
          />
        </Card>
        <Card title="مثال‌ها">
          <div className="chips">
            {list.map(p => (
              <button
                key={p.id}
                className={`chip ${!c.custom && c.preset === p.id ? 'on' : ''}`}
                onClick={() => set({ preset: p.id, params: defaults(p), custom: false })}
              >
                {p.name}
              </button>
            ))}
            <button className={`chip ${c.custom ? 'on' : ''}`} onClick={() => set({ custom: true })}>
              دلخواه
            </button>
          </div>
          {!c.custom && <p className="muted small mt">{S.preset.desc}</p>}
          {!c.custom && S.preset.params.map(p => <Field key={p.k} label={p.label} value={S.params[p.k]} min={p.min} max={p.max} step={p.step} onChange={v => set({ params: { ...c.params, [p.k]: v } })} />)}
          {c.custom && (
            <div className="mt">
              <Section>{dt ? 'x[n]' : 'x(t)'}</Section>
              <input className="inp" value={c.cx} onChange={e => set({ cx: e.target.value })} spellCheck={false} aria-label="ورودی" />
              <Section>{dt ? 'h[n]' : 'h(t)'}</Section>
              <input className="inp" value={c.ch} onChange={e => set({ ch: e.target.value })} spellCheck={false} aria-label="پاسخ ضربه" />
              {S.error && <p className="err">{S.error}</p>}
            </div>
          )}
        </Card>
        <Card title="کنترل">
          <div className="row">
            <button className="btn primary" onClick={() => set({ playing: !c.playing })}>
              <Icon name={c.playing ? 'pause' : 'play'} size={14} />
              {c.playing ? 'توقف' : 'پخش'}
            </button>
            <span className="kbd">Space</span>
          </div>
          <Field
            label={dt ? 'n (لحظه‌ی خروجی)' : 't (لحظه‌ی خروجی)'}
            value={cur}
            min={dt ? lo : lo}
            max={hi}
            step={dt ? 1 : 0.05}
            onChange={v => set(dt ? { n: v, playing: false } : { t: v, playing: false })}
            fmt={v => (dt ? fa(v) : nfa(v, 2))}
          />
          <Field label="سرعت پخش" value={c.speed} min={0.25} max={3} step={0.25} onChange={speed => set({ speed })} />
          <Toggle checked={c.show3d} onChange={show3d => set({ show3d })}>
            نمایش سه‌بعدی
          </Toggle>
        </Card>
      </aside>

      <div className="stack">
        {S.error ? (
          <Card>
            <p className="err">{S.error}</p>
          </Card>
        ) : (
          <>
            <Card title={dt ? 'وارونه‌سازی و لغزاندن' : 'وارونه‌سازی و لغزاندن'} sub={dt ? `y[${fa(Math.round(c.n))}] = Σ x[k]·h[${fa(Math.round(c.n))}−k]` : `t = ${nfa(c.t, 2)}`}>
              <Plot series={plotA} xRange={[lo - (dt ? 1.5 : 1), hi + (dt ? 1.5 : 1)]} height={230} xLabel={dt ? 'k' : 'τ'} vlines={dt ? [] : [{ x: c.t, color: 'amber' }]} />
            </Card>
            <div className="grid2">
              <Card title="حاصل‌ضرب" sub={dt ? `مجموع = ${nfa(yNow, 3)}` : `مساحت = ${nfa(yNow, 3)}`}>
                <Plot series={plotB} xRange={[lo - (dt ? 1.5 : 1), hi + (dt ? 1.5 : 1)]} height={220} xLabel={dt ? 'k' : 'τ'} />
              </Card>
              <Card title="خروجی" sub={dt ? `y[${fa(Math.round(c.n))}] = ${nfa(yNow, 3)}` : `y(${nfa(c.t, 2)}) = ${nfa(yNow, 3)}`}>
                <Plot series={plotC} xRange={[lo - (dt ? 1.5 : 0), hi + (dt ? 1.5 : 0)]} height={220} xLabel={dt ? 'n' : 't'} vlines={dt ? [{ x: Math.round(c.n), color: 'amber' }] : [{ x: c.t, color: 'amber' }]} />
              </Card>
            </div>

            <div className="grid2">
              {terms && (
                <Card title="جمله‌های مجموع">
                  {terms.length ? (
                    <table className="tbl">
                      <thead>
                        <tr>
                          <th>k</th>
                          <th>x[k]</th>
                          <th>h[n−k]</th>
                          <th>حاصل‌ضرب</th>
                        </tr>
                      </thead>
                      <tbody>
                        {terms.slice(0, 9).map(t => (
                          <tr key={t.k}>
                            <td>{t.k}</td>
                            <td>{num(t.a, 3)}</td>
                            <td>{num(t.b, 3)}</td>
                            <td>{num(t.p, 3)}</td>
                          </tr>
                        ))}
                        <tr>
                          <td colSpan={3}>Σ</td>
                          <td>
                            <b>{num(frame.sum, 4)}</b>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  ) : (
                    <p className="muted">دو سیگنال هم‌پوشانی ندارند؛ y[n] = 0.</p>
                  )}
                </Card>
              )}
              {S.closed && (
                <Card title="نواحی و فرمول بسته" sub={check !== null ? <Badge ok={check < (dt ? 1e-9 : 0.02)}>{check < (dt ? 1e-9 : 0.02) ? `منطبق · خطا ${num(check, 2)}` : `اختلاف ${num(check, 2)}`}</Badge> : null}>
                  <div className="pieces">
                    {S.closed.pieces.map((p, i) => (
                      <div key={i} className={`piece ${activePiece === i ? 'on' : ''}`}>
                        <b>{p.range}</b>
                        <span>y = {p.value}</span>
                      </div>
                    ))}
                  </div>
                  <p className="muted small mt lt">{S.closed.text}</p>
                </Card>
              )}
              {!terms && !S.closed && (
                <Card title="روند محاسبه">
                  <div className="metrics">
                    <Metric label="مساحت فعلی ∫x(τ)h(t−τ)dτ" mono>
                      {nfa(yNow, 4)}
                    </Metric>
                  </div>
                </Card>
              )}
            </div>

            {data3d && (
              <Card title={dt ? 'ماتریس سه‌بعدی x[k]·h[n−k]' : 'رویه‌ی سه‌بعدی x(τ)·h(t−τ)'} tight>
                <ConvScene3D data={data3d} cursor={{ index: cursorIndex }} height={430} />
              </Card>
            )}
          </>
        )}
      </div>
    </div>
  )
}
