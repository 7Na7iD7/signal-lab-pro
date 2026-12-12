import { linspace } from '../format.js'
import { windowEnergy, peakOf, PEAK_FLOOR } from './sampling.js'
import { findPeriodCT } from './period.js'

export function signalMetrics(sig) {
  const dt = sig.domain === 'dt'
  const out = {}
  const hasImpulse = !dt && sig.impulses.length > 0

  if (dt) {
    const e = L => {
      let s = 0
      for (let n = -L; n <= L; n++) s += sig.f(n) ** 2
      return s
    }
    const e1 = e(100)
    const e2 = e(200)
    out.energy = e2 > 1.02 * e1 + 1e-9 ? Infinity : e2
    if (!Number.isFinite(out.energy)) {
      const p1 = e1 / 201
      const p2 = e2 / 401
      out.power = Math.abs(p2 - p1) < 0.03 * Math.max(p2, 1e-9) ? p2 : Infinity
    } else out.power = 0
  } else if (hasImpulse) {
    out.energy = Infinity
    out.power = Infinity
  } else {
    const h = 0.01
    const e1 = windowEnergy(sig, 25, h)
    const e2 = windowEnergy(sig, 50, h)
    out.energy = e2 > 1.02 * e1 + 1e-9 ? Infinity : e2
    if (!Number.isFinite(out.energy)) {
      const p1 = e1 / 50
      const p2 = e2 / 100
      out.power = Math.abs(p2 - p1) < 0.03 * Math.max(p2, 1e-9) ? p2 : Infinity
    } else out.power = 0
  }

  out.periodic = false
  out.period = null
  if (!hasImpulse) {
    if (dt) {
      const xs = []
      for (let n = -300; n <= 500; n++) xs.push(sig.f(n))
      const pk = Math.max(peakOf(xs), PEAK_FLOOR)
      let constant = true
      for (let i = 1; i < xs.length; i++) if (Math.abs(xs[i] - xs[0]) > 1e-9 * pk) constant = false
      if (constant) {
        out.periodic = true
        out.period = 1
      } else {
        for (let N = 1; N <= 200; N++) {
          let ok = true
          for (let i = 0; i + N < xs.length; i++) {
            if (Math.abs(xs[i + N] - xs[i]) > 1e-6 * pk) {
              ok = false
              break
            }
          }
          if (ok) {
            out.periodic = true
            out.period = N
            break
          }
        }
      }
    } else {
      const p = findPeriodCT(sig.f)
      out.periodic = p.periodic
      out.period = p.period
    }
  }

  const sym = (lo, hi) => {
    let ev = 0
    let od = 0
    let pk = PEAK_FLOOR
    const pts = dt ? Array.from({ length: hi - lo + 1 }, (_, i) => lo + i) : linspace(lo, hi, 801)
    for (const t of pts) {
      const a = sig.f(t)
      const b = sig.f(-t)
      pk = Math.max(pk, Math.abs(a))
      ev = Math.max(ev, Math.abs(a - b))
      od = Math.max(od, Math.abs(a + b))
    }
    return { even: ev < 1e-9 * pk + 1e-12, odd: od < 1e-9 * pk + 1e-12 }
  }
  const s = hasImpulse
    ? {
        even: sig.impulses.every(i => sig.impulses.some(j => Math.abs(j.t + i.t) < 1e-9 && Math.abs(j.w - i.w) < 1e-9)),
        odd: sig.impulses.every(i => sig.impulses.some(j => Math.abs(j.t + i.t) < 1e-9 && Math.abs(j.w + i.w) < 1e-9))
      }
    : sym(0, dt ? 100 : 20)
  out.even = s.even
  out.odd = s.odd
  return out
}
