import { useMemo } from 'react'
import { sampleComplex } from '../../../engine/signals.js'

export function useComplexViews(signal, dt, series) {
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
  return { cplx, cseries, helixCurves }
}
