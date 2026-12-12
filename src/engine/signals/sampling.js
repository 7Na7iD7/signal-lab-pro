import { linspace } from '../format.js'

export function sampleSignal(sig, a, b, count) {
  const dt = sig.domain === 'dt'
  if (dt) {
    const lo = Math.ceil(a)
    const hi = Math.floor(b)
    const x = []
    const y = []
    for (let n = lo; n <= hi; n++) {
      x.push(n)
      y.push(sig.f(n))
    }
    return { x, y }
  }
  const x = linspace(a, b, count)
  return { x, y: x.map(sig.f) }
}

export function sampleComplex(sig, a, b, count) {
  const x = linspace(a, b, count)
  return { t: x, re: x.map(sig.f), im: x.map(sig.fim || (() => 0)) }
}

export const PEAK_FLOOR = 1e-12

export function peakOf(arr) {
  let m = 0
  for (const v of arr) m = Math.max(m, Math.abs(v))
  return m
}

export function windowEnergy(sig, L, h) {
  let s = 0
  for (let t = -L; t <= L; t += h) {
    const v = sig.f(t)
    s += v * v * h
  }
  return s
}
