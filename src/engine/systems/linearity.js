import { maxDiff, TOL } from './discrete.js'

export function testLinearity(system, inputs, pts) {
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
  return res
}
