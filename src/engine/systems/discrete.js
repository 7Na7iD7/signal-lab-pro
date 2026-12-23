import { exprSystem, CT_SYSTEMS } from './continuous.js'

export const DT_SYSTEMS = [
  ['dt-sq2', 'y[n] = 2x²[n]', '2*x(n)^2'],
  ['dt-sqarg', 'y[n] = 2x[n²]', '2*x(n^2)'],
  ['dt-acc', 'y[n] = Σ x[k]  (k ≤ n)', 'sx(n)'],
  ['dt-avg', 'y[n] = (x[n] + x[n−1]) / 2', '(x(n)+x(n-1))/2'],
  ['dt-fd', 'y[n] = x[n+1] − x[n]', 'x(n+1)-x(n)'],
  ['dt-aff', 'y[n] = 2x[n−1] + 1', '2*x(n-1)+1'],
  ['dt-rev', 'y[n] = x[−n]', 'x(-n)'],
  ['dt-mod', 'y[n] = n·x[n]', 'n*x(n)'],
  ['dt-dec', 'y[n] = x[2n]', 'x(2*n)']
].map(([id, name, src]) => exprSystem(id, name, src, 'dt'))

export const ALL_SYSTEMS = [...CT_SYSTEMS, ...DT_SYSTEMS]

export function customSystem(src, domain) {
  return exprSystem('custom', src, src, domain)
}

export function series(a, b) {
  return {
    id: `${a.id}>${b.id}`,
    name: `${b.name}  ∘  ${a.name}`,
    domain: a.domain,
    apply: xf => b.apply(a.apply(xf))
  }
}

export function parallel(a, b) {
  return {
    id: `${a.id}+${b.id}`,
    name: `(${a.name}) + (${b.name})`,
    domain: a.domain,
    apply: xf => {
      const ya = a.apply(xf)
      const yb = b.apply(xf)
      return t => ya(t) + yb(t)
    }
  }
}

export function rng(seed) {
  let s = seed >>> 0
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 4294967296
  }
}

export function makeInputs(domain, seed, count) {
  const r = rng(seed)
  const out = []
  for (let i = 0; i < count; i++) {
    if (domain === 'ct') {
      const parts = Array.from({ length: 3 }, () => ({
        a: (r() - 0.5) * 3,
        c: (r() - 0.5) * 8,
        w: 0.6 + r() * 1.8,
        k: 0.8 + r() * 2.2,
        ph: r() * 6.28
      }))
      out.push(t =>
        parts.reduce((s, p) => s + p.a * Math.exp(-((t - p.c) ** 2) / (2 * p.w * p.w)) * Math.cos(p.k * t + p.ph), 0)
      )
    } else {
      const table = new Map()
      const val = n => {
        if (!table.has(n)) table.set(n, Math.abs(n) > 10 ? 0 : Math.round((r() - 0.5) * 8) / 2)
        return table.get(n)
      }
      for (let n = -10; n <= 10; n++) val(n)
      out.push(n => val(Math.round(n)))
    }
  }
  return out
}

export function pointsOf(domain) {
  if (domain === 'ct') {
    const pts = []
    for (let i = 0; i <= 160; i++) pts.push(-6 + (12 * i) / 160)
    return pts
  }
  return Array.from({ length: 25 }, (_, i) => i - 12)
}

export const maxDiff = (f, g, pts) => {
  let d = 0
  let sc = 1
  for (const t of pts) {
    const a = f(t)
    const b = g(t)
    sc = Math.max(sc, Math.abs(a), Math.abs(b))
    const v = Math.abs(a - b)
    d = Number.isNaN(v) ? Infinity : Math.max(d, v)
  }
  return { d, rel: d / sc }
}

export const TOL = 1e-6
