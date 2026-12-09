import { affine, linspace } from './format.js'
import { compileSignal, ExprError } from './expr.js'

const step = x => (x >= 0 ? 1 : 0)

export const BASES = [
  {
    id: 'step',
    name: 'پله واحد',
    sym: 'u',
    params: [],
    f: t => step(t),
    tex: 'u(t)'
  },
  {
    id: 'pulse',
    name: 'پالس',
    sym: 'p',
    params: [{ k: 'W', label: 'پهنا', min: 0.5, max: 6, step: 0.5, def: 1 }],
    f: (t, p) => (t >= 0 && t < p.W ? 1 : 0),
    tex: 'u(t) − u(t − W)'
  },
  {
    id: 'impulse',
    name: 'ضربه',
    sym: 'δ',
    params: [],
    f: () => 0,
    impulse: true,
    tex: 'δ(t)'
  },
  {
    id: 'exp',
    name: 'نمایی حقیقی',
    sym: 'e',
    params: [{ k: 'b', label: 'نرخ b', min: -2, max: 1, step: 0.1, def: 0.4 }],
    f: (t, p) => Math.exp(p.b * t),
    tex: 'e^(bt)'
  },
  {
    id: 'sin',
    name: 'سینوسی',
    sym: 'sin',
    params: [{ k: 'w', label: 'فرکانس ω', min: 0.2, max: 12, step: 0.1, def: 3 }],
    f: (t, p) => Math.sin(p.w * t),
    tex: 'sin(ωt)'
  },
  {
    id: 'cos',
    name: 'کسینوسی',
    sym: 'cos',
    params: [{ k: 'w', label: 'فرکانس ω', min: 0.2, max: 12, step: 0.1, def: 3 }],
    f: (t, p) => Math.cos(p.w * t),
    tex: 'cos(ωt)'
  },
  {
    id: 'ramp',
    name: 'شیب',
    sym: 'r',
    params: [],
    f: t => (t > 0 ? t : 0),
    tex: 'r(t) = t·u(t)'
  },
  {
    id: 'sinstep',
    name: 'سینوسی وله',
    sym: 'sin·u',
    params: [{ k: 'w', label: 'فرکانس ω', min: 0.2, max: 12, step: 0.1, def: 3 }],
    f: (t, p) => Math.sin(p.w * t) * step(t),
    tex: 'sin(ωt)·u(t)'
  },
  {
    id: 'sinexp',
    name: 'سینوسی نمایی وله',
    sym: 'sin·e·u',
    params: [
      { k: 'w', label: 'فرکانس ω', min: 0.2, max: 12, step: 0.1, def: 4 },
      { k: 'b', label: 'نرخ b', min: -1.5, max: 0.5, step: 0.05, def: -0.35 }
    ],
    f: (t, p) => Math.sin(p.w * t) * Math.exp(p.b * t) * step(t),
    tex: 'e^(bt)·sin(ωt)·u(t)'
  },
  {
    id: 'sinc',
    name: 'سینک',
    sym: 'sinc',
    params: [],
    f: t => (Math.abs(t) < 1e-12 ? 1 : Math.sin(Math.PI * t) / (Math.PI * t)),
    tex: 'sin(πt)/(πt)'
  },
  {
    id: 'tri',
    name: 'مثلثی',
    sym: 'Λ',
    params: [],
    f: t => Math.max(0, 1 - Math.abs(t)),
    tex: 'Λ(t)'
  },
  {
    id: 'cexp',
    name: 'نمایی مختلط',
    sym: 'e^st',
    complex: true,
    params: [
      { k: 'a', label: 'قسمت حقیقی a', min: -1, max: 0.5, step: 0.05, def: -0.1 },
      { k: 'w', label: 'قسمت موهومی b', min: 0.5, max: 8, step: 0.1, def: 3 }
    ],
    f: (t, p) => Math.exp(p.a * t) * Math.cos(p.w * t),
    fim: (t, p) => Math.exp(p.a * t) * Math.sin(p.w * t),
    tex: 'e^((a+jb)t)'
  },
  {
    id: 'custom',
    name: 'عبارت دلخواه',
    sym: 'f(t)',
    params: [],
    custom: true,
    f: () => 0,
    tex: 'f(t)'
  }
]

export const baseById = id => BASES.find(b => b.id === id) || BASES[0]

export const defaultParams = id =>
  Object.fromEntries(baseById(id).params.map(p => [p.k, p.def]))

export const SIGNAL_PRESETS = [
  { name: '۲u(t)', base: 'step', A: 2, t0: 0, flip: false, scale: 1 },
  { name: 'u(−t)', base: 'step', A: 1, t0: 0, flip: true, scale: 1 },
  { name: 'u(t − 3)', base: 'step', A: 1, t0: 3, flip: false, scale: 1 },
  { name: 'u(−t − 3)', base: 'step', A: 1, t0: -3, flip: true, scale: 1 },
  { name: 'p(t) = u(t) − u(t−1)', base: 'pulse', A: 1, t0: 0, flip: false, scale: 1, params: { W: 1 } },
  { name: 'sin(ωt)·u(t)', base: 'sinstep', A: 1, t0: 0, flip: false, scale: 1, params: { w: 3 } },
  { name: 'e^(bt)', base: 'exp', A: 1, t0: 0, flip: false, scale: 1, params: { b: 0.4 } },
  { name: 'e^((a+jb)t)', base: 'cexp', A: 1, t0: 0, flip: false, scale: 1, params: { a: -0.1, w: 3 } }
]

export const CUSTOM_PRESETS = [
  { name: '۲δ(t) + δ(t−1) − ۳δ(t+2)', src: '2*delta(t) + delta(t-1) - 3*delta(t+2)' },
  { name: '۲cos(ωt)·δ(t)', src: '2*cos(3*t)*delta(t)' },
  { name: 'u(t) + 2u(t−1) − 2u(t−2) − u(t−3)', src: 'u(t) + 2*u(t-1) - 2*u(t-2) - u(t-3)' },
  { name: 'sin(ωt)·e^(0.5t)·u(t)', src: 'sin(3*t)*exp(0.4*t)*u(t)' },
  { name: 'sin(ωt)·r(t)·u(t)', src: 'sin(6*t)*t*u(t)' },
  { name: 'cos(2n)', src: 'cos(2*n)' }
]

export function buildSignal(st) {
  const base = baseById(st.base)
  const params = { ...defaultParams(st.base), ...(st.params || {}) }
  const sigma = (st.flip ? -1 : 1) * st.scale
  const dt = st.domain === 'dt'
  const shift = dt ? Math.round(st.t0) : st.t0
  const A = st.A

  if (base.custom) {
    try {
      const c = compileSignal(st.src || '0', st.domain, { A, a: A }, [])
      const p = { A, a: A }
      const g = c.make(p)
      const imps = dt ? [] : c.impulses(p)
      return {
        domain: st.domain,
        f: g,
        impulses: imps,
        label: st.src,
        complex: false
      }
    } catch (e) {
      return {
        domain: st.domain,
        f: () => 0,
        impulses: [],
        label: '',
        complex: false,
        error: e instanceof ExprError ? e.message : 'عبارت نامعتبر است'
      }
    }
  }

  const arg = t => sigma * (t - shift)

  if (base.impulse) {
    if (dt) {
      const f = n => (Math.abs(arg(n)) < 1e-9 ? A : 0)
      return { domain: 'dt', f, impulses: [], label: labelOf(st, base, sigma, shift), complex: false }
    }
    const t0 = shift
    return {
      domain: 'ct',
      f: () => 0,
      impulses: [{ t: t0, w: A / Math.abs(sigma) }],
      label: labelOf(st, base, sigma, shift),
      complex: false
    }
  }

  const f = t => A * base.f(arg(t), params)
  const out = {
    domain: st.domain,
    f,
    impulses: [],
    label: labelOf(st, base, sigma, shift),
    complex: !!base.complex
  }
  if (base.complex) out.fim = t => A * base.fim(arg(t), params)
  return out
}

function labelOf(st, base, sigma, shift) {
  const v = st.domain === 'dt' ? 'n' : 't'
  const inner = affine(sigma, -sigma * shift).replace(/t/g, v)
  const a = Math.abs(st.A - 1) < 1e-9 ? '' : st.A === -1 ? '−' : String(+st.A.toFixed(2)).replace('-', '−') + '·'
  const br = st.domain === 'dt' ? ['[', ']'] : ['(', ')']
  const map = {
    step: `u${br[0]}${inner}${br[1]}`,
    pulse: `p${br[0]}${inner}${br[1]}`,
    impulse: `δ${br[0]}${inner}${br[1]}`,
    exp: `e^(${st.params?.b ?? 0.4}·${inner})`,
    sin: `sin(${st.params?.w ?? 3}·(${inner}))`,
    cos: `cos(${st.params?.w ?? 3}·(${inner}))`,
    ramp: `r${br[0]}${inner}${br[1]}`,
    sinstep: `sin(${st.params?.w ?? 3}·(${inner}))·u(${inner})`,
    sinexp: `e^(${st.params?.b ?? -0.35}·(${inner}))·sin(${st.params?.w ?? 4}·(${inner}))·u(${inner})`,
    sinc: `sinc${br[0]}${inner}${br[1]}`,
    tri: `Λ${br[0]}${inner}${br[1]}`,
    cexp: `e^((${st.params?.a ?? -0.1}+j${st.params?.w ?? 3})·(${inner}))`
  }
  return a + (map[base.id] || base.tex)
}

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

const PEAK_FLOOR = 1e-12

function peakOf(arr) {
  let m = 0
  for (const v of arr) m = Math.max(m, Math.abs(v))
  return m
}

function windowEnergy(sig, L, h) {
  let s = 0
  for (let t = -L; t <= L; t += h) {
    const v = sig.f(t)
    s += v * v * h
  }
  return s
}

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
