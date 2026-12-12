import { compileSignal } from '../expr.js'
import { WAVES, mod, TAU } from './waves.js'

export const waveById = id => WAVES.find(w => w.id === id) || WAVES[0]

export function buildWave(state) {
  const w = waveById(state.wave)
  const T = w.fixedT ? w.fixedT : state.T
  const params = { d: 0.25, ...(state.params || {}) }
  if (w.custom) {
    try {
      const c = compileSignal(state.src || '0', 'ct', { T }, [])
      const g = c.make({ T })
      return { T, f: t => g(mod(t, T)), error: null, wave: w, params }
    } catch (e) {
      return { T, f: () => 0, error: e.message || 'عبارت نامعتبر است', wave: w, params }
    }
  }
  return { T, f: t => w.f(t, T, params), error: null, wave: w, params }
}

export function coefficients(f, T, K, M = 4096) {
  const w0 = TAU / T
  const out = []
  const xs = new Float64Array(M)
  for (let i = 0; i < M; i++) xs[i] = f(((i + 0.5) * T) / M)
  for (let k = -K; k <= K; k++) {
    let re = 0
    let im = 0
    for (let i = 0; i < M; i++) {
      const th = k * w0 * (((i + 0.5) * T) / M)
      re += xs[i] * Math.cos(th)
      im -= xs[i] * Math.sin(th)
    }
    out.push({ k, re: re / M, im: im / M })
  }
  return out
}

export function coefAt(coefs, k) {
  const K = (coefs.length - 1) / 2
  return coefs[k + K]
}

export function synthesize(coefs, N, T, ts) {
  const w0 = TAU / T
  const K = (coefs.length - 1) / 2
  const n = Math.min(N, K)
  const out = new Float64Array(ts.length)
  for (let i = 0; i < ts.length; i++) {
    let s = coefs[K].re
    for (let k = 1; k <= n; k++) {
      const a = coefs[K + k]
      const b = coefs[K - k]
      const c = Math.cos(k * w0 * ts[i])
      const sn = Math.sin(k * w0 * ts[i])
      s += (a.re + b.re) * c - (a.im - b.im) * sn
    }
    out[i] = s
  }
  return Array.from(out)
}

export function phasorChain(coefs, N, T, t) {
  const w0 = TAU / T
  const K = (coefs.length - 1) / 2
  const n = Math.min(N, K)
  const order = [0]
  for (let k = 1; k <= n; k++) order.push(k, -k)
  let x = 0
  let y = 0
  const pts = [{ x: 0, y: 0, k: 0, r: 0 }]
  for (const k of order) {
    const c = coefs[K + k]
    const th = k * w0 * t
    const re = c.re * Math.cos(th) - c.im * Math.sin(th)
    const im = c.re * Math.sin(th) + c.im * Math.cos(th)
    x += re
    y += im
    pts.push({ x, y, k, r: Math.hypot(c.re, c.im), vx: re, vy: im })
  }
  return pts
}

export function complexSynth(coefs, N, T, ts) {
  const w0 = TAU / T
  const K = (coefs.length - 1) / 2
  const n = Math.min(N, K)
  const re = new Float64Array(ts.length)
  const im = new Float64Array(ts.length)
  for (let i = 0; i < ts.length; i++) {
    let sr = 0
    let si = 0
    for (let k = -n; k <= n; k++) {
      const c = coefs[K + k]
      const th = k * w0 * ts[i]
      const cs = Math.cos(th)
      const sn = Math.sin(th)
      sr += c.re * cs - c.im * sn
      si += c.re * sn + c.im * cs
    }
    re[i] = sr
    im[i] = si
  }
  return { re: Array.from(re), im: Array.from(im) }
}
