import { maxDiff, TOL } from './discrete.js'

export function testTimeInvariance(system, inputs, pts) {
  const shifts = system.domain === 'ct' ? [0.7, -1.3, 2.1] : [1, -2, 3]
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
  return {
    ok: tiWorst.rel < TOL,
    diff: tiWorst.d,
    evidence: { ...tiEvid, labelA: 'T[x(t − t₀)]', labelB: 'y(t − t₀)' }
  }
}
