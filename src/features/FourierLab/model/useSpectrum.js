import { useMemo } from 'react'
import { filterResponse } from '../../../engine/fourier.js'
import { KMAX } from '../limits.js'

// Stem data for |a_k|, |b_k| and the scaled |H(jω)| overlay.
export function useSpectrum({ f, fp, W, coefs, out }) {
  const Kshow = Math.min(KMAX, Math.max(12, f.N + 4))
  const ks = useMemo(() => Array.from({ length: 2 * Kshow + 1 }, (_, i) => i - Kshow), [Kshow])
  const mag = c => Math.hypot(c.re, c.im)
  const specIn = useMemo(() => ks.map(k => mag(coefs[k + KMAX])), [ks, coefs])
  const specOut = useMemo(() => (out ? ks.map(k => mag(out[k + KMAX])) : null), [ks, out])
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
  return { Kshow, spectrumSeries }
}
