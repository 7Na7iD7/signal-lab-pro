import { filterById } from './power.js'
import { TAU } from './waves.js'

export function filterResponse(id, params, w) {
  const f = filterById(id)
  const p = { ...Object.fromEntries(f.params.map(q => [q.k, q.def])), ...params }
  return f.H(w, p)
}

export function applyFilter(coefs, T, id, params) {
  const w0 = TAU / T
  return coefs.map(c => {
    const [hr, hi] = filterResponse(id, params, c.k * w0)
    return { k: c.k, re: c.re * hr - c.im * hi, im: c.re * hi + c.im * hr }
  })
}

export function periodicWaveData(coefs, N) {
  const K = (coefs.length - 1) / 2
  const n = Math.min(N, K, 128)
  const real = new Float32Array(n + 1)
  const imag = new Float32Array(n + 1)
  for (let k = 1; k <= n; k++) {
    const a = coefs[K + k]
    real[k] = 2 * a.re
    imag[k] = -2 * a.im
  }
  return { real, imag, dc: coefs[K].re }
}
