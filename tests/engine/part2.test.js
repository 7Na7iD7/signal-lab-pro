import { describe, it, expect } from 'vitest'
import { DT_PRESETS, CT_PRESETS, convSeriesDT, convCT, ctSignalFrom, convDT } from '../../src/engine/convolution.js'

describe('discrete convolution matches the notes', () => {
  it('example 1 : 0.5δ[n] + 2δ[n−1] with three ones', () => {
    const p = DT_PRESETS[0]
    const { y } = convSeriesDT(p.x({}), p.h({}), -3, 8)
    const m = Object.fromEntries(convSeriesDT(p.x({}), p.h({}), -3, 8).n.map((n, i) => [n, y[i]]))
    expect([m[0], m[1], m[2], m[3], m[4], m[-1]]).toEqual([0.5, 2.5, 2.5, 2, 0, 0])
  })
  it('all presets agree with their closed forms', () => {
    for (const p of DT_PRESETS) {
      const params = Object.fromEntries(p.params.map(q => [q.k, q.def]))
      const cl = p.closed(params)
      if (!cl) continue
      const { n, y } = convSeriesDT(p.x(params), p.h(params), -5, 25)
      n.forEach((nn, i) => expect(y[i], `${p.id} n=${nn}`).toBeCloseTo(cl.f(nn), 9))
    }
  })
  it('δ shifts the sequence', () => {
    const x = n => (n === 3 ? 1 : 0)
    const h = n => (n >= 0 && n < 3 ? n + 1 : 0)
    expect([convDT(x, h, 3), convDT(x, h, 4), convDT(x, h, 5)]).toEqual([1, 2, 3])
  })
})

describe('continuous convolution matches the notes', () => {
  it('all presets agree with their closed forms', () => {
    for (const p of CT_PRESETS) {
      const params = Object.fromEntries(p.params.map(q => [q.k, q.def]))
      const cl = p.closed(params)
      if (!cl) continue
      const r = convCT(ctSignalFrom(p.x(params)), ctSignalFrom(p.h(params)), -2, 12, 0.005)
      let worst = 0
      r.t.forEach((t, i) => {
        worst = Math.max(worst, Math.abs(r.y[i] - cl.f(t)))
      })
      expect(worst, p.id).toBeLessThan(0.02)
    }
  })
  it('impulse train convolution shifts and scales h', () => {
    const r = convCT(ctSignalFrom('2*delta(t-1)'), ctSignalFrom('p(t)'), -1, 5, 0.01)
    const at = t => r.y[Math.round((t + 1) / 0.01)]
    expect(at(1.5)).toBeCloseTo(2, 5)
    expect(at(0.5)).toBeCloseTo(0, 5)
    expect(at(2.5)).toBeCloseTo(0, 5)
  })
})
