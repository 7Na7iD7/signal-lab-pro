import { useMemo } from 'react'
import { complexSynth } from '../../../engine/fourier.js'

// Series for the time plot and the 3D helix.
export function useCurves({ f, W, coefs, out, ts, truth, approx, approxOut }) {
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
  return { timeSeries, helix }
}
