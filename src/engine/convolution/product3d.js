import { linspace } from '../format.js'

export function product3D(sx, sh, lo, hi, n) {
  const tau = linspace(lo, hi, n)
  const tt = linspace(lo, hi, n)
  const xs = tau.map(sx.f)
  const z = []
  for (let j = 0; j < n; j++) {
    const row = new Float32Array(n)
    for (let i = 0; i < n; i++) row[i] = xs[i] * sh.f(tt[j] - tau[i])
    z.push(row)
  }
  return { tau, t: tt, z }
}
