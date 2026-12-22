import FourierLabView1 from './FourierLabView1.jsx'
import { useEffect, useMemo } from 'react'
import { useLab } from '../../app/store.js'

import { WAVES, waveById, buildWave, coefficients, synthesize, complexSynth, powerParseval, gibbsOvershoot, FILTERS, filterById, filterResponse, applyFilter, periodicWaveData } from '../../engine/fourier.js'
import * as audio from '../../engine/audio.js'

import { KMAX, cplx } from './limits.jsx'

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
    <FourierLabView1 f={f} set={set} w={w} W={W} filt={filt} fp={fp} out={out} timeSeries={timeSeries} pv={pv} gibbs={gibbs} spectrumSeries={spectrumSeries} Kshow={Kshow} tableK={tableK} coefs={coefs} helix={helix} />
  )
}
