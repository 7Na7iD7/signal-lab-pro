import { trim } from './poly.js'
import { roots } from './roots.js'

export function stepSim(num, den, ts) {
  num = trim(num)
  den = trim(den)
  const n = den.length - 1
  if (num.length > den.length) return null
  if (n < 1) return ts.map(() => num[0] / den[0])
  const a = den.map(c => c / den[0]),
    b = Array(n + 1).fill(0)
  num.forEach((v, i) => (b[n + 1 - num.length + i] = v / den[0]))
  const D = b[0],
    c = Array.from({ length: n }, (_, k) => b[k + 1] - D * a[k + 1])
  const rate = Math.max(...roots(den).map(r => Math.hypot(r[0], r[1])), 1)
  const dx = x =>
    Array.from({ length: n }, (_, i) => (i < n - 1 ? x[i + 1] : 1 - x.reduce((s, xv, k) => s + a[n - k] * xv, 0)))
  const out = [],
    x = Array(n).fill(0)
  const yOf = () => D + x.reduce((s, xv, k) => s + c[n - 1 - k] * xv, 0)
  let t = 0
  for (const T of ts) {
    const m = Math.min(4000, Math.max(1, Math.ceil(((T - t) * rate) / 0.08)), 4000),
      h = (T - t) / m
    for (let s = 0; s < m && h > 0; s++) {
      const add = (u, v, k) => u.map((q, i) => q + v[i] * k)
      const k1 = dx(x),
        k2 = dx(add(x, k1, h / 2)),
        k3 = dx(add(x, k2, h / 2)),
        k4 = dx(add(x, k3, h))
      for (let i = 0; i < n; i++) x[i] += (h / 6) * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i])
    }
    t = T
    out.push(yOf())
  }
  return out
}
