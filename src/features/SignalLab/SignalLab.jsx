import SignalLabView2 from './SignalLabView2.jsx'

import { useMemo } from 'react'
import { useLab } from '../../app/store.js'

import { BASES, baseById, defaultParams, buildSignal, sampleSignal, sampleComplex, signalMetrics, evenOddParts, aliasInfo, sampleHold, SIGNAL_PRESETS, CUSTOM_PRESETS } from '../../engine/signals.js'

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
    <SignalLabView2 sig={sig} changeDomain={changeDomain} set={set} list={list} dt={dt} base={base} signal={signal} params={params} cseries={cseries} cplx={cplx} view={view} metrics={metrics} classify={classify} eoPlots={eoPlots} samp={samp} data={data} alias={alias} helixCurves={helixCurves} />
  )
}
