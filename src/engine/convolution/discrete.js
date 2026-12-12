import { linspace } from '../format.js'

export const dtSeq = (map, lo, hi) => n => (n >= lo && n <= hi ? (typeof map === 'function' ? map(n) : (map[n - lo] ?? 0)) : 0)

export function convDT(fx, fh, n, lo = -60, hi = 60) {
  let s = 0
  for (let k = lo; k <= hi; k++) s += fx(k) * fh(n - k)
  return s
}

export function convFramesDT(fx, fh, n, lo, hi) {
  const k = []
  const x = []
  const hf = []
  const prod = []
  let sum = 0
  for (let i = lo; i <= hi; i++) {
    const a = fx(i)
    const b = fh(n - i)
    k.push(i)
    x.push(a)
    hf.push(b)
    prod.push(a * b)
    sum += a * b
  }
  return { k, x, h: hf, prod, sum }
}

export function convSeriesDT(fx, fh, lo, hi, kLo = -60, kHi = 60) {
  const n = []
  const y = []
  for (let i = lo; i <= hi; i++) {
    n.push(i)
    y.push(convDT(fx, fh, i, kLo, kHi))
  }
  return { n, y }
}

export function supportDT(f, lo = -60, hi = 60) {
  let a = null
  let b = null
  for (let i = lo; i <= hi; i++) {
    if (Math.abs(f(i)) > 1e-12) {
      if (a === null) a = i
      b = i
    }
  }
  return a === null ? null : [a, b]
}

export function convCT(sx, sh, lo, hi, dt = 0.01) {
  const nPts = Math.round((hi - lo) / dt) + 1
  const t = new Float64Array(nPts)
  const xs = new Float64Array(nPts)
  const hs = new Float64Array(nPts)
  for (let i = 0; i < nPts; i++) {
    t[i] = lo + i * dt
    xs[i] = sx.f(t[i])
    hs[i] = sh.f(t[i])
  }
  const y = new Float64Array(nPts)
  const z0 = Math.round(-lo / dt)
  for (let j = 0; j < nPts; j++) {
    let acc = 0
    const lim = j + z0
    const i0 = Math.max(0, lim - (nPts - 1))
    const i1 = Math.min(nPts - 1, lim)
    for (let i = i0; i <= i1; i++) {
      const hv = hs[lim - i]
      const xv = xs[i]
      if (xv !== 0 && hv !== 0) acc += xv * hv
    }
    y[j] = acc * dt
  }
  const impulses = []
  const shift = (src, imps) => {
    for (const im of imps) {
      for (let j = 0; j < nPts; j++) y[j] += im.w * src.f(t[j] - im.t)
    }
  }
  shift(sh, sx.impulses || [])
  shift(sx, sh.impulses || [])
  for (const a of sx.impulses || []) for (const b of sh.impulses || []) impulses.push({ t: a.t + b.t, w: a.w * b.w })
  return { t: Array.from(t), y: Array.from(y), impulses }
}

export function convFrameCT(sx, sh, tc, lo, hi, count = 800) {
  const tau = linspace(lo, hi, count)
  const x = tau.map(sx.f)
  const hf = tau.map(v => sh.f(tc - v))
  const prod = x.map((v, i) => v * hf[i])
  let area = 0
  const cum = new Array(count).fill(0)
  for (let i = 1; i < count; i++) {
    area += ((prod[i] + prod[i - 1]) / 2) * (tau[i] - tau[i - 1])
    cum[i] = area
  }
  let impulseExtra = 0
  for (const im of sx.impulses || []) impulseExtra += im.w * sh.f(tc - im.t)
  for (const im of sh.impulses || []) impulseExtra += im.w * sx.f(tc - im.t)
  return { tau, x, h: hf, prod, cum, area: area + impulseExtra }
}

export const rectDT = (lo, hi) => n => (n >= lo && n <= hi ? 1 : 0)
