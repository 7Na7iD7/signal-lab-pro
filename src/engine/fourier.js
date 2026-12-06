import { compileSignal } from './expr.js'

const TAU = Math.PI * 2
const mod = (a, b) => ((a % b) + b) % b

export const WAVES = [
  {
    id: 'square',
    name: 'موج مربعی',
    params: [],
    fixedT: false,
    f: (t, T) => (mod(t, T) < T / 2 ? 1 : -1),
    exact: (k, T, p) => (k === 0 ? [0, 0] : k % 2 === 0 ? [0, 0] : [0, -2 / (Math.PI * k)])
  },
  {
    id: 'pulse',
    name: 'قطار پالس',
    params: [{ k: 'd', label: 'چرخه‌ی کار d', min: 0.05, max: 0.95, step: 0.05, def: 0.25 }],
    f: (t, T, p) => {
      const m = mod(t + T / 2, T) - T / 2
      return Math.abs(m) < (p.d * T) / 2 ? 1 : 0
    },
    exact: (k, T, p) => (k === 0 ? [p.d, 0] : [Math.sin(Math.PI * k * p.d) / (Math.PI * k), 0])
  },
  {
    id: 'triangle',
    name: 'موج مثلثی',
    params: [],
    f: (t, T) => {
      const m = mod(t + T / 2, T) - T / 2
      return 1 - (4 * Math.abs(m)) / T
    },
    exact: null
  },
  {
    id: 'saw',
    name: 'دندانه‌اره‌ای',
    params: [],
    f: (t, T) => (2 * mod(t + T / 2, T)) / T - 1,
    exact: null
  },
  {
    id: 'fullwave',
    name: 'یکسوشده‌ی تمام‌موج',
    params: [],
    f: (t, T) => Math.abs(Math.sin((Math.PI * t) / T)),
    exact: null
  },
  {
    id: 'halfwave',
    name: 'یکسوشده‌ی نیم‌موج',
    params: [],
    f: (t, T) => Math.max(0, Math.sin((TAU * t) / T)),
    exact: null
  },
  {
    id: 'notes1',
    name: 'مثال جزوه · ۱ + ½cos۲πt + cos۴πt + ⅔cos۶πt',
    params: [],
    fixedT: 1,
    f: t => 1 + 0.5 * Math.cos(TAU * t) + Math.cos(2 * TAU * t) + (2 / 3) * Math.cos(3 * TAU * t),
    exact: k => {
      const a = Math.abs(k)
      if (a === 0) return [1, 0]
      if (a === 1) return [0.25, 0]
      if (a === 2) return [0.5, 0]
      if (a === 3) return [1 / 3, 0]
      return [0, 0]
    }
  },
  {
    id: 'notes2',
    name: 'تمرین جزوه · ω₀ = ۴π',
    params: [],
    fixedT: 0.5,
    f: t =>
      0.5 +
      (1 / 8) * Math.sin(4 * Math.PI * t) +
      (1 / 4) * Math.cos(8 * Math.PI * t) +
      (1 / 5) * Math.sin(12 * Math.PI * t) +
      0.5 * Math.cos(8 * Math.PI * t + Math.PI / 2),
    exact: k => {
      switch (k) {
        case 0:
          return [0.5, 0]
        case 1:
          return [0, -1 / 16]
        case -1:
          return [0, 1 / 16]
        case 2:
          return [1 / 8, 1 / 4]
        case -2:
          return [1 / 8, -1 / 4]
        case 3:
          return [0, -1 / 10]
        case -3:
          return [0, 1 / 10]
        default:
          return [0, 0]
      }
    }
  },
  {
    id: 'custom',
    name: 'عبارت دلخواه (یک دوره)',
    params: [],
    custom: true,
    f: () => 0,
    exact: null
  }
]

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

export function powerParseval(coefs, N) {
  const K = (coefs.length - 1) / 2
  let part = 0
  let total = 0
  for (let k = -K; k <= K; k++) {
    const c = coefs[K + k]
    const p = c.re * c.re + c.im * c.im
    total += p
    if (Math.abs(k) <= N) part += p
  }
  return { part, total, ratio: total > 0 ? part / total : 1 }
}

export function timePower(f, T, M = 4096) {
  let s = 0
  for (let i = 0; i < M; i++) {
    const v = f(((i + 0.5) * T) / M)
    s += v * v
  }
  return s / M
}

export function gibbsOvershoot(coefs, N, f, T) {
  const M = 2400
  const xs = []
  for (let i = 0; i < M; i++) xs.push((i * T) / M)
  const approx = synthesize(coefs, N, T, xs)
  const truth = xs.map(f)
  let jump = 0
  let jumpAt = -1
  for (let i = 1; i < M; i++) {
    const d = Math.abs(truth[i] - truth[i - 1])
    if (d > jump) {
      jump = d
      jumpAt = i
    }
  }
  if (jump < 0.2) return { jump: 0, overshoot: 0, percent: 0 }
  const lo = Math.min(truth[jumpAt], truth[jumpAt - 1])
  const hi = Math.max(truth[jumpAt], truth[jumpAt - 1])
  const win = Math.max(8, Math.round((0.8 * M) / Math.max(N, 1)) + 6)
  let over = 0
  for (let i = Math.max(0, jumpAt - win); i < Math.min(M, jumpAt + win); i++) {
    over = Math.max(over, approx[i] - hi, lo - approx[i])
  }
  return { jump, overshoot: over, percent: (over / jump) * 100 }
}

export const FILTERS = [
  { id: 'none', name: 'بدون فیلتر', params: [], H: () => [1, 0] },
  {
    id: 'lp',
    name: 'پایین‌گذر RC',
    params: [{ k: 'wc', label: 'فرکانس قطع ω_c', min: 2, max: 150, step: 1, def: 25 }],
    H: (w, p) => {
      const x = w / p.wc
      return [1 / (1 + x * x), -x / (1 + x * x)]
    }
  },
  {
    id: 'hp',
    name: 'بالاگذر RC',
    params: [{ k: 'wc', label: 'فرکانس قطع ω_c', min: 2, max: 150, step: 1, def: 25 }],
    H: (w, p) => {
      const x = w / p.wc
      return [(x * x) / (1 + x * x), x / (1 + x * x)]
    }
  },
  {
    id: 'bp',
    name: 'میان‌گذر مرتبه‌ی دوم',
    params: [
      { k: 'wc', label: 'فرکانس مرکزی', min: 5, max: 150, step: 1, def: 40 },
      { k: 'Q', label: 'ضریب کیفیت Q', min: 1, max: 20, step: 0.5, def: 6 }
    ],
    H: (w, p) => {
      const a = 1 - (w / p.wc) ** 2
      const b = w / p.wc / p.Q
      const den = a * a + b * b
      return [(b * b) / den, (b * a) / den]
    }
  },
  {
    id: 'ideal',
    name: 'پایین‌گذر ایده‌آل',
    params: [{ k: 'wc', label: 'فرکانس قطع ω_c', min: 2, max: 150, step: 1, def: 30 }],
    H: (w, p) => [Math.abs(w) <= p.wc ? 1 : 0, 0]
  },
  {
    id: 'delay',
    name: 'تأخیر خالص e^(−jωτ)',
    params: [{ k: 'tau', label: 'تأخیر τ', min: 0, max: 1, step: 0.01, def: 0.15 }],
    H: (w, p) => [Math.cos(w * p.tau), -Math.sin(w * p.tau)]
  },
  {
    id: 'diff',
    name: 'مشتق‌گیر jω',
    params: [],
    H: w => [0, w]
  },
  {
    id: 'int',
    name: 'انتگرال‌گیر 1/(jω)',
    params: [],
    H: w => (Math.abs(w) < 1e-9 ? [0, 0] : [0, -1 / w])
  }
]

export const filterById = id => FILTERS.find(f => f.id === id) || FILTERS[0]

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
