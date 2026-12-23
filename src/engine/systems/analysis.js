import { pointsOf, makeInputs } from './discrete.js'
import { testLinearity } from './linearity.js'
import { testTimeInvariance } from './invariance.js'
import { testMemoryCausality } from './causality.js'
import { testStability } from './stability.js'

export function analyze(system) {
  const pts = pointsOf(system.domain)
  const inputs = makeInputs(system.domain, 12345, 6)
  const res = testLinearity(system, inputs, pts)
  res.timeInvariant = testTimeInvariance(system, inputs, pts)
  Object.assign(res, testMemoryCausality(system, inputs, pts))
  res.stable = testStability(system)
  return res
}
