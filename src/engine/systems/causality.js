export function testMemoryCausality(system, inputs, pts) {
  const dom = system.domain
  const res = {}
  const probes = dom === 'ct' ? [-3.1, -0.9, 0.7, 2.3, 4.2] : [-5, -2, 1, 3, 6]
  const bumpAround = t0 =>
    dom === 'ct' ? t => (t - t0) * Math.exp(-((t - t0) ** 2) / 4) : n => (n - t0) * Math.exp(-((n - t0) ** 2) / 4)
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
  res.memoryless = {
    ok: memWorst < memTol,
    diff: memWorst,
    evidence: { ...memEvid, labelA: 'y', labelB: 'y با اغتشاش' }
  }
  res.causal = {
    ok: causWorst < 1e-4,
    diff: causWorst,
    evidence: { ...causEvid, labelA: 'y', labelB: 'y با اغتشاش آینده' }
  }
  return res
}
