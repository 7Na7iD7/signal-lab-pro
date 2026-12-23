import { trim } from './poly.js'

const cmul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]]
const cdiv = (a, b) => {
  const d = b[0] * b[0] + b[1] * b[1] || 1e-300
  return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]
}

export function roots(p) {
  p = trim(p)
  const n = p.length - 1
  if (n < 1) return []
  const a = p.map(c => c / p[0])
  const f = z =>
    a.reduce(
      (acc, c) => {
        const m = cmul(acc, z)
        return [m[0] + c, m[1]]
      },
      [0, 0]
    )
  const r = 1 + Math.max(...a.slice(1).map(Math.abs))
  const z = Array.from({ length: n }, (_, k) => [
    r * 0.6 * Math.cos((2 * Math.PI * k) / n + 0.4),
    r * 0.6 * Math.sin((2 * Math.PI * k) / n + 0.4)
  ])
  for (let it = 0; it < 500; it++) {
    let mv = 0
    for (let i = 0; i < n; i++) {
      let d = [1, 0]
      for (let j = 0; j < n; j++) if (j !== i) d = cmul(d, [z[i][0] - z[j][0], z[i][1] - z[j][1]])
      const dz = cdiv(f(z[i]), d)
      z[i] = [z[i][0] - dz[0], z[i][1] - dz[1]]
      mv = Math.max(mv, Math.hypot(dz[0], dz[1]))
    }
    if (mv < 1e-12) break
  }
  return z.map(([re, im]) => [Math.abs(re) < 1e-7 ? 0 : re, Math.abs(im) < 1e-7 ? 0 : im])
}
