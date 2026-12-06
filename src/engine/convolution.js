import { compileSignal } from './expr.js'
import { linspace } from './format.js'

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

const rectDT = (lo, hi) => n => (n >= lo && n <= hi ? 1 : 0)

export const DT_PRESETS = [
  {
    id: 'notes-1',
    name: 'مثال جزوه ۱ · x = ۰٫۵δ[n] + ۲δ[n−۱]',
    desc: 'ورودی دو ضربه و پاسخ ضربه‌ی سه نمونه‌ی یک؛ روش جمع پاسخ‌های جابه‌جاشده',
    params: [],
    x: () => n => (n === 0 ? 0.5 : n === 1 ? 2 : 0),
    h: () => n => (n >= 0 && n <= 2 ? 1 : 0),
    view: [-3, 8],
    closed: () => ({
      text: 'y[n] = 0.5h[n] + 2h[n−1]',
      pieces: [],
      f: n => [0.5, 2.5, 2.5, 2][n] ?? 0
    })
  },
  {
    id: 'notes-2',
    name: 'مثال جزوه ۲ · αⁿu[n] ∗ u[n]',
    desc: 'ورودی نمایی وله و پاسخ ضربه‌ی پله؛ جمع سری هندسی',
    params: [{ k: 'a', label: 'α', min: 0.2, max: 1.4, step: 0.05, def: 0.8 }],
    x: p => n => (n >= 0 ? Math.pow(p.a, n) : 0),
    h: () => n => (n >= 0 ? 1 : 0),
    view: [-3, 14],
    closed: p => ({
      text: 'n ≥ 0 :  y[n] = Σₖ₌₀ⁿ αᵏ = (1 − αⁿ⁺¹)/(1 − α)',
      pieces: [
        { range: 'n < 0', value: '0' },
        { range: 'n ≥ 0', value: '(1 − αⁿ⁺¹)/(1 − α)' }
      ],
      piece: n => (n < 0 ? 0 : 1),
      f: n => (n < 0 ? 0 : Math.abs(1 - p.a) < 1e-12 ? n + 1 : (1 - Math.pow(p.a, n + 1)) / (1 - p.a))
    })
  },
  {
    id: 'notes-3',
    name: 'مثال جزوه ۳ · مستطیل ∗ نمایی محدود',
    desc: 'پنج ناحیه‌ی هم‌پوشانی؛ x[n]=1 برای ۰≤n≤۴ و h[n]=αⁿ برای ۰≤n≤۶',
    params: [{ k: 'a', label: 'α', min: 0.5, max: 1.6, step: 0.05, def: 1.2 }],
    x: () => rectDT(0, 4),
    h: p => n => (n >= 0 && n <= 6 ? Math.pow(p.a, n) : 0),
    view: [-3, 14],
    closed: p => {
      const a = p.a
      const g = Math.abs(a - 1) < 1e-12
      const geo = (m, M) => {
        let s = 0
        for (let i = m; i <= M; i++) s += Math.pow(a, i)
        return s
      }
      return {
        text: 'چهار ناحیه‌ی غیرصفر بر پایه‌ی فصل مشترک x[k] و h[n−k]',
        pieces: [
          { range: 'n < 0', value: '0' },
          { range: '0 ≤ n ≤ 4', value: '(αⁿ⁺¹ − 1)/(α − 1)' },
          { range: '4 < n ≤ 6', value: 'αⁿ⁻⁴(α⁵ − 1)/(α − 1)' },
          { range: '6 < n ≤ 10', value: '(α⁷ − αⁿ⁻⁴)/(α − 1)' },
          { range: 'n > 10', value: '0' }
        ],
        piece: n => (n < 0 ? 0 : n <= 4 ? 1 : n <= 6 ? 2 : n <= 10 ? 3 : 4),
        f: n => {
          if (n < 0 || n > 10) return 0
          if (g) return Math.min(4, n) - Math.max(0, n - 6) + 1
          if (n <= 4) return (Math.pow(a, n + 1) - 1) / (a - 1)
          if (n <= 6) return (Math.pow(a, n - 4) * (Math.pow(a, 5) - 1)) / (a - 1)
          return geo(n - 4, 6)
        }
      }
    }
  },
  {
    id: 'moving',
    name: 'میانگین‌گیر متحرک ∗ سیگنال نوفه‌دار',
    desc: 'فیلتر پایین‌گذر ساده: h[n] پنج نمونه‌ی ۰٫۲',
    params: [{ k: 'a', label: 'دامنه‌ی نوفه', min: 0, max: 1.5, step: 0.1, def: 0.6 }],
    x: p => n => (n >= 0 && n <= 24 ? (n < 12 ? 1 : 0) + p.a * Math.sin(5.3 * n * n * 0.17 + n) : 0),
    h: () => n => (n >= 0 && n <= 4 ? 0.2 : 0),
    view: [-2, 32],
    closed: () => null
  }
]

export const CT_PRESETS = [
  {
    id: 'ct-1',
    name: 'مثال جزوه · e^(−at)u(t) ∗ u(t)',
    desc: 'انتگرال نمایی؛ پاسخ پله‌ی یک سیستم مرتبه‌ی اول',
    params: [{ k: 'a', label: 'a', min: 0.3, max: 3, step: 0.1, def: 1 }],
    x: p => `exp(-${p.a}*t)*u(t)`,
    h: () => 'u(t)',
    view: [-2, 8],
    closed: p => ({
      text: 't ≥ 0 :  y(t) = ∫₀ᵗ e^(−aτ) dτ = (1 − e^(−at)) / a',
      pieces: [
        { range: 't < 0', value: '0' },
        { range: 't ≥ 0', value: '(1 − e^(−at))/a' }
      ],
      piece: t => (t < 0 ? 0 : 1),
      f: t => (t < 0 ? 0 : (1 - Math.exp(-p.a * t)) / p.a)
    })
  },
  {
    id: 'ct-2',
    name: 'مثال جزوه · پالس ∗ شیب (چهار ناحیه)',
    desc: 'x(t) پالس به پهنای T و h(t)=t روی بازه‌ی [۰, ۲T]',
    params: [{ k: 'T', label: 'T', min: 0.5, max: 2.5, step: 0.25, def: 1 }],
    x: p => `u(t)-u(t-${p.T})`,
    h: p => `t*(u(t)-u(t-${2 * p.T}))`,
    view: [-1, 8],
    closed: p => {
      const T = p.T
      return {
        text: 'نواحی بر پایه‌ی لبه‌های t ، t−۲T ، T ، ۲T',
        pieces: [
          { range: 't < 0', value: '0' },
          { range: '0 ≤ t ≤ T', value: 't²/2' },
          { range: 'T ≤ t ≤ 2T', value: 'tT − T²/2' },
          { range: '2T ≤ t ≤ 3T', value: '−t²/2 + Tt + 3T²/2' },
          { range: 't > 3T', value: '0' }
        ],
        piece: t => (t < 0 ? 0 : t <= T ? 1 : t <= 2 * T ? 2 : t <= 3 * T ? 3 : 4),
        f: t => {
          if (t < 0 || t > 3 * T) return 0
          if (t <= T) return (t * t) / 2
          if (t <= 2 * T) return t * T - (T * T) / 2
          return -(t * t) / 2 + T * t + (3 * T * T) / 2
        }
      }
    }
  },
  {
    id: 'ct-3',
    name: 'پالس ∗ پالس = مثلث',
    desc: 'کانولوشن دو مستطیل مساوی، تابع مثلثی می‌دهد',
    params: [{ k: 'T', label: 'پهنا', min: 0.5, max: 3, step: 0.25, def: 1.5 }],
    x: p => `u(t)-u(t-${p.T})`,
    h: p => `u(t)-u(t-${p.T})`,
    view: [-1, 8],
    closed: p => ({
      text: 'مثلثی با قله‌ی T در t = T',
      pieces: [
        { range: '0 ≤ t ≤ T', value: 't' },
        { range: 'T ≤ t ≤ 2T', value: '2T − t' },
        { range: 'غیر این صورت', value: '0' }
      ],
      piece: t => (t < 0 || t > 2 * p.T ? 2 : t <= p.T ? 0 : 1),
      f: t => (t < 0 || t > 2 * p.T ? 0 : t <= p.T ? t : 2 * p.T - t)
    })
  },
  {
    id: 'ct-4',
    name: 'ضربه‌ها ∗ پالس (تکرار و جابه‌جایی)',
    desc: 'کانولوشن با δ همان سیگنال جابه‌جاشده است',
    params: [],
    x: () => 'delta(t) + 0.6*delta(t-2.5) - 0.4*delta(t-4)',
    h: () => 'p(t) + 0.5*p(t-1)',
    view: [-1, 8],
    closed: () => null
  },
  {
    id: 'ct-5',
    name: 'e^(−t)u(t) ∗ e^(−2t)u(t)',
    desc: 'دو نمایی وله با نرخ‌های متفاوت',
    params: [],
    x: () => 'exp(-t)*u(t)',
    h: () => 'exp(-2*t)*u(t)',
    view: [-1, 8],
    closed: () => ({
      text: 'y(t) = e^(−t) − e^(−2t)   برای t ≥ 0',
      pieces: [
        { range: 't < 0', value: '0' },
        { range: 't ≥ 0', value: 'e^(−t) − e^(−2t)' }
      ],
      piece: t => (t < 0 ? 0 : 1),
      f: t => (t < 0 ? 0 : Math.exp(-t) - Math.exp(-2 * t))
    })
  }
]

export function ctSignalFrom(src) {
  const c = compileSignal(src, 'ct', {}, [])
  return { f: c.make({}), impulses: c.impulses({}) }
}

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
