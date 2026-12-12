import { pointsOf, makeInputs, maxDiff, TOL } from './discrete.js'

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
