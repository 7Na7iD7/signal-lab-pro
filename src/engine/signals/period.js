import { linspace } from '../format.js'
import { PEAK_FLOOR } from './sampling.js'

export function findPeriodCT(f) {
  const h = 0.02
  const lo = -20
  const n = 2000
  const xs = new Float64Array(n)
  for (let i = 0; i < n; i++) xs[i] = f(lo + i * h)
  let pk = PEAK_FLOOR
  for (const v of xs) pk = Math.max(pk, Math.abs(v))
  let constant = true
  for (let i = 1; i < n; i++) if (Math.abs(xs[i] - xs[0]) > 1e-9 * pk) constant = false
  if (constant) return { periodic: true, period: null }
  const maxShift = 500
  const err = new Float64Array(maxShift + 2)
  for (let m = 1; m <= maxShift + 1; m++) {
    let e = 0
    for (let i = 0; i + m < n; i += 3) e = Math.max(e, Math.abs(xs[i + m] - xs[i]))
    err[m] = e
  }
  const refine = T => {
    let e = 0
    for (let i = 0; i < 400; i++) {
      const t = -10 + (i * 20) / 400
      e = Math.max(e, Math.abs(f(t + T) - f(t)))
    }
    return e
  }
  let tried = 0
  for (let m = 2; m <= maxShift && tried < 4; m++) {
    if (err[m] < err[m - 1] && err[m] <= err[m + 1] && err[m] < 0.12 * pk) {
      tried++
      let a = (m - 1.5) * h
      let b = (m + 1.5) * h
      for (let k = 0; k < 60; k++) {
        const c1 = a + (b - a) / 3
        const c2 = b - (b - a) / 3
        if (refine(c1) < refine(c2)) b = c2
        else a = c1
      }
      const T = (a + b) / 2
      if (refine(T) < 1e-6 * pk + 1e-9) return { periodic: true, period: T }
    }
  }
  return { periodic: false, period: null }
}

export function evenOddParts(sig, a, b, count) {
  const x = linspace(a, b, count)
  return {
    x,
    even: x.map(t => (sig.f(t) + sig.f(-t)) / 2),
    odd: x.map(t => (sig.f(t) - sig.f(-t)) / 2)
  }
}

export function aliasInfo(w, Ts) {
  const fs = 1 / Ts
  const f0 = Math.abs(w) / (2 * Math.PI)
  const nyq = fs / 2
  const k = Math.round(f0 / fs)
  const apparent = Math.abs(f0 - k * fs)
  return { f0, fs, nyq, aliased: f0 > nyq + 1e-9, apparent }
}

export function sampleHold(sig, Ts, a, b) {
  const stems = { x: [], y: [] }
  const lo = Math.ceil(a / Ts)
  const hi = Math.floor(b / Ts)
  for (let n = lo; n <= hi; n++) {
    stems.x.push(n * Ts)
    stems.y.push(sig.f(n * Ts))
  }
  const hx = []
  const hy = []
  for (let i = 0; i < stems.x.length; i++) {
    hx.push(stems.x[i], stems.x[i] + Ts - 1e-9)
    hy.push(stems.y[i], stems.y[i])
  }
  return { stems, hold: { x: hx, y: hy } }
}
