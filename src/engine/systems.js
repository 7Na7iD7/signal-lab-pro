import { compileSystem } from './expr.js'

export const CT_RANGE = [-8, 8]
export const DT_RANGE = [-14, 14]

const memo = new WeakMap()

function gridCache(xf, key, build) {
  let m = memo.get(xf)
  if (!m) {
    m = {}
    memo.set(xf, m)
  }
  if (!m[key]) m[key] = build()
  return m[key]
}

const H_DIFF = 1e-3
const H_INT = 0.004
const L_INT = 30

function makeEnv(xf, domain) {
  const f = { x: t => xf(t) }
  if (domain === 'ct') {
    f.dx = t => (xf(t) - xf(t - H_DIFF)) / H_DIFF
    f.ix = t => {
      const g = gridCache(xf, 'ix', () => {
        const n = Math.round((2 * L_INT) / H_INT) + 1
        const c = new Float64Array(n)
        let prev = xf(-L_INT)
        for (let i = 1; i < n; i++) {
          const v = xf(-L_INT + i * H_INT)
          c[i] = c[i - 1] + ((prev + v) / 2) * H_INT
          prev = v
        }
        return c
      })
      if (t <= -L_INT) return 0
      const pos = (t + L_INT) / H_INT
      const i = Math.min(g.length - 2, Math.floor(pos))
      const fr = pos - i
      return g[i] * (1 - fr) + g[i + 1] * fr
    }
  } else {
    f.sx = n => {
      const g = gridCache(xf, 'sx', () => {
        const lo = -400
        const hi = 400
        const c = new Float64Array(hi - lo + 1)
        let acc = 0
        for (let k = lo; k <= hi; k++) {
          acc += xf(k)
          c[k - lo] = acc
        }
        return { c, lo, hi }
      })
      const i = Math.round(n)
      if (i < g.lo) return 0
      return g.c[Math.min(i, g.hi) - g.lo]
    }
  }
  return f
}

export function exprSystem(id, name, src, domain, extra = {}) {
  const compiled = compileSystem(src, {})
  return {
    id,
    name,
    src,
    domain,
    apply: xf => {
      const f = makeEnv(xf, domain)
      return t => compiled.fn({ t, p: {}, f })
    },
    ...extra
  }
}

export const CT_SYSTEMS = [
  ['ct-affine', 'y = 2x + 1', '2*x(t)+1'],
  ['ct-affine-delay', 'y = 2x(t−1) + 1', '2*x(t-1)+1'],
  ['ct-affine-adv', 'y = 2x(t+1) + 1', '2*x(t+1)+1'],
  ['ct-square', 'y = x²', 'x(t)^2'],
  ['ct-scale', 'y = 3x', '3*x(t)'],
  ['ct-p9', 'y = 4x²(t) + √x(t) + x(t)/2', '4*x(t)^2+sqrt(x(t))+x(t)/2'],
  ['ct-diff', 'y = dx/dt', 'dx(t)'],
  ['ct-int', 'y = ∫x dt', 'ix(t)'],
  ['ct-tvary', 'y = 2x(t−1) + t', '2*x(t-1)+t'],
  ['ct-rational', 'y = x / (x − 5)', 'x(t)/(x(t)-5)'],
  ['ct-rev', 'y = x(−t)', 'x(-t)'],
  ['ct-scalet', 'y = x(2t)', 'x(2*t)'],
  ['ct-tx', 'y = t·x(t)', 't*x(t)'],
  ['ct-avg', 'y = (x(t) + x(t−1)) / 2', '(x(t)+x(t-1))/2']
].map(([id, name, src]) => exprSystem(id, name, src, 'ct'))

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

function rng(seed) {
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
      out.push(t => parts.reduce((s, p) => s + p.a * Math.exp(-((t - p.c) ** 2) / (2 * p.w * p.w)) * Math.cos(p.k * t + p.ph), 0))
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

function pointsOf(domain) {
  if (domain === 'ct') {
    const pts = []
    for (let i = 0; i <= 160; i++) pts.push(-6 + (12 * i) / 160)
    return pts
  }
  return Array.from({ length: 25 }, (_, i) => i - 12)
}

const maxDiff = (f, g, pts) => {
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

const TOL = 1e-6

export function analyze(system) {
  const dom = system.domain
  const pts = pointsOf(dom)
  const inputs = makeInputs(dom, 12345, 6)
  const shifts = dom === 'ct' ? [0.7, -1.3, 2.1] : [1, -2, 3]
  const res = {}

  let addWorst = { d: 0 }
  let addEvid = null
  for (let i = 0; i + 1 < inputs.length; i += 2) {
    const x1 = inputs[i]
    const x2 = inputs[i + 1]
    const sum = t => x1(t) + x2(t)
    const y1 = system.apply(x1)
    const y2 = system.apply(x2)
    const ys = system.apply(sum)
    const rhs = t => y1(t) + y2(t)
    const m = maxDiff(ys, rhs, pts)
    if (!addEvid || m.d > addWorst.d) {
      addWorst = m
      addEvid = { x1, x2, a: ys, b: rhs, input: sum }
    }
  }
  res.additive = {
    ok: addWorst.rel < TOL,
    diff: addWorst.d,
    evidence: { ...addEvid, labelA: 'T[x₁ + x₂]', labelB: 'y₁ + y₂' }
  }

  let homWorst = { d: 0 }
  let homEvid = null
  const kk = 2.5
  for (let i = 0; i < 3; i++) {
    const x = inputs[i]
    const scaled = t => kk * x(t)
    const y = system.apply(x)
    const ysc = system.apply(scaled)
    const rhs = t => kk * y(t)
    const m = maxDiff(ysc, rhs, pts)
    if (!homEvid || m.d > homWorst.d) {
      homWorst = m
      homEvid = { x, a: ysc, b: rhs, input: scaled }
    }
  }
  res.homogeneous = {
    ok: homWorst.rel < TOL,
    diff: homWorst.d,
    evidence: { ...homEvid, labelA: 'T[k·x]', labelB: 'k·y', k: kk }
  }

  res.linear = { ok: res.additive.ok && res.homogeneous.ok }

  let tiWorst = { d: 0 }
  let tiEvid = null
  for (let i = 0; i < 3; i++) {
    const x = inputs[i]
    const y = system.apply(x)
    for (const t0 of shifts) {
      const xs = t => x(t - t0)
      const lhs = system.apply(xs)
      const rhs = t => y(t - t0)
      const m = maxDiff(lhs, rhs, pts)
      if (!tiEvid || m.d > tiWorst.d) {
        tiWorst = m
        tiEvid = { x, t0, a: lhs, b: rhs, input: xs }
      }
    }
  }
  res.timeInvariant = {
    ok: tiWorst.rel < TOL,
    diff: tiWorst.d,
    evidence: { ...tiEvid, labelA: 'T[x(t − t₀)]', labelB: 'y(t − t₀)' }
  }

  const probes = dom === 'ct' ? [-3.1, -0.9, 0.7, 2.3, 4.2] : [-5, -2, 1, 3, 6]
  const bumpAround = t0 => (dom === 'ct' ? t => (t - t0) * Math.exp(-((t - t0) ** 2) / 4) : n => (n - t0) * Math.exp(-((n - t0) ** 2) / 4))
  const bumpFuture = t0 =>
    dom === 'ct'
      ? t => (t > t0 ? (t - t0) ** 3 * Math.exp(-(t - t0)) : 0)
      : n => (n > t0 ? (n - t0) * Math.exp(-(n - t0) / 3) : 0)

  let memWorst = 0
  let memEvid = null
  let causWorst = 0
  let causEvid = null
  for (let i = 0; i < 3; i++) {
    const x = inputs[i]
    const y = system.apply(x)
    for (const t0 of probes) {
      const g = bumpAround(t0)
      const xm = t => x(t) + 2 * g(t)
      const ym = system.apply(xm)
      const d = Math.abs(ym(t0) - y(t0))
      const dd = Number.isNaN(d) ? Infinity : d
      if (dd > memWorst || !memEvid) {
        memWorst = Math.max(memWorst, dd)
        memEvid = { x, t0, a: y, b: ym, input: xm }
      }
      const h = bumpFuture(t0)
      const xc = t => x(t) + 3 * h(t)
      const yc = system.apply(xc)
      let dc = 0
      const left = pts.filter(t => t <= t0 + 1e-9)
      for (const t of left) dc = Math.max(dc, Math.abs(yc(t) - y(t)))
      if (Number.isNaN(dc)) dc = Infinity
      if (dc > causWorst || !causEvid) {
        causWorst = Math.max(causWorst, dc)
        causEvid = { x, t0, a: y, b: yc, input: xc }
      }
    }
  }
  const memTol = 1e-5
  res.memoryless = { ok: memWorst < memTol, diff: memWorst, evidence: { ...memEvid, labelA: 'y', labelB: 'y با اغتشاش' } }
  res.causal = { ok: causWorst < 1e-4, diff: causWorst, evidence: { ...causEvid, labelA: 'y', labelB: 'y با اغتشاش آینده' } }

  const sup = (y, W) => {
    let m = 0
    if (dom === 'ct') {
      for (let t = -W; t <= W; t += W / 400) {
        const v = Math.abs(y(t))
        m = Number.isNaN(v) ? Infinity : Math.max(m, v)
      }
    } else {
      for (let n = -W; n <= W; n++) {
        const v = Math.abs(y(n))
        m = Number.isNaN(v) ? Infinity : Math.max(m, v)
      }
    }
    return m
  }
  const bounded = []
  for (let c = -10; c <= 10; c++) {
    bounded.push(() => c)
    bounded.push(t => (t >= 0 ? c : 0))
  }
  bounded.push(t => Math.sin(1.3 * t), t => (Math.sin(0.7 * t) >= 0 ? 1 : -1), t => Math.cos(0.4 * t))
  let unstable = false
  let worst = 0
  let growEvid = null
  for (const b of bounded) {
    const y = system.apply(b)
    const a = sup(y, dom === 'ct' ? 10 : 20)
    const c = sup(y, dom === 'ct' ? 40 : 80)
    if (!Number.isFinite(c) || c > 1e5 || (c > 25 && c > 2.2 * a)) {
      unstable = true
      if (!growEvid || c > worst) {
        worst = c
        growEvid = { input: b, y }
      }
    }
  }
  res.stable = { ok: !unstable, evidence: growEvid }
  return res
}

export const PROP_META = [
  { id: 'additive', title: 'جمع‌پذیری', rule: 'T[x₁+x₂] = y₁+y₂', group: 'خطی بودن' },
  { id: 'homogeneous', title: 'همگنی', rule: 'T[k·x] = k·y', group: 'خطی بودن' },
  { id: 'timeInvariant', title: 'تغییرناپذیری با زمان', rule: 'x(t−t₀) → y(t−t₀)', group: 'زمان' },
  { id: 'memoryless', title: 'بی‌حافظه بودن', rule: 'y(t₀) فقط به x(t₀) وابسته است', group: 'حافظه' },
  { id: 'causal', title: 'علّی بودن', rule: 'y(t₀) به x(t>t₀) وابسته نیست', group: 'علیت' },
  { id: 'stable', title: 'پایداری (تجربی)', rule: 'ورودی کراندار ⇒ خروجی کراندار', group: 'پایداری' }
]

export function summary(res) {
  return {
    linear: res.linear.ok,
    timeInvariant: res.timeInvariant.ok,
    memoryless: res.memoryless.ok,
    causal: res.causal.ok,
    stable: res.stable.ok,
    lti: res.linear.ok && res.timeInvariant.ok
  }
}
