import { describe, it, expect } from 'vitest'
import {
  WAVES,
  buildWave,
  coefficients,
  coefAt,
  synthesize,
  powerParseval,
  timePower,
  gibbsOvershoot,
  applyFilter,
  filterResponse
} from '../../src/engine/fourier.js'

describe('Fourier series', () => {
  const coefOf = (id, T = 1, params = {}) => {
    const w = buildWave({ wave: id, T, params })
    return { w, c: coefficients(w.f, w.T, 12) }
  }
  it('notes example 1 : a0=1, a±1=1/4, a±2=1/2, a±3=1/3', () => {
    const { c } = coefOf('notes1')
    const g = k => coefAt(c, k)
    expect(g(0).re).toBeCloseTo(1, 6)
    expect(g(1).re).toBeCloseTo(0.25, 6)
    expect(g(-1).re).toBeCloseTo(0.25, 6)
    expect(g(2).re).toBeCloseTo(0.5, 6)
    expect(g(3).re).toBeCloseTo(1 / 3, 6)
    expect(Math.abs(g(4).re)).toBeLessThan(1e-9)
  })
  it('notes exercise agrees with hand derivation', () => {
    const { c, w } = coefOf('notes2')
    for (let k = -4; k <= 4; k++) {
      const e = WAVES.find(q => q.id === 'notes2').exact(k)
      expect(coefAt(c, k).re).toBeCloseTo(e[0], 6)
      expect(coefAt(c, k).im).toBeCloseTo(e[1], 6)
    }
    expect(w.T).toBe(0.5)
  })
  it('square wave and pulse train agree with closed forms', () => {
    for (const [id, params] of [
      ['square', {}],
      ['pulse', { d: 0.3 }],
      ['pulse', { d: 0.5 }]
    ]) {
      const { c, w } = coefOf(id, 2, params)
      for (let k = -9; k <= 9; k++) {
        const e = w.wave.exact(k, w.T, w.params)
        expect(coefAt(c, k).re, `${id} k=${k} re`).toBeCloseTo(e[0], 3)
        expect(coefAt(c, k).im, `${id} k=${k} im`).toBeCloseTo(e[1], 3)
      }
    }
  })
  it('Parseval : sum |a_k|² equals mean power', () => {
    const w = buildWave({ wave: 'triangle', T: 1, params: {} })
    const c = coefficients(w.f, w.T, 60)
    const pv = powerParseval(c, 60)
    expect(pv.total).toBeCloseTo(timePower(w.f, w.T), 3)
  })
  it('Gibbs overshoot tends to about 9% of the jump', () => {
    const w = buildWave({ wave: 'square', T: 1, params: {} })
    const c = coefficients(w.f, w.T, 60)
    const g = gibbsOvershoot(c, 41, w.f, w.T)
    expect(g.percent).toBeGreaterThan(7)
    expect(g.percent).toBeLessThan(11)
  })
  it('synthesis converges to the waveform', () => {
    const w = buildWave({ wave: 'triangle', T: 1, params: {} })
    const c = coefficients(w.f, w.T, 40)
    const ts = [0.1, 0.23, 0.37, 0.61, 0.9]
    const s = synthesize(c, 40, w.T, ts)
    ts.forEach((t, i) => expect(s[i]).toBeCloseTo(w.f(t), 2))
  })
  it('custom one-period expression', () => {
    const w = buildWave({ wave: 'custom', T: 2, src: 'T/2 - abs(t - T/2)', params: {} })
    expect(w.error).toBe(null)
    expect(w.f(1)).toBeCloseTo(1)
    expect(w.f(3)).toBeCloseTo(1)
  })
  it('LTI response : delay multiplies a_k by e^{-jkω0τ} (notes example)', () => {
    const w = buildWave({ wave: 'notes1', T: 1, params: {} })
    const c = coefficients(w.f, w.T, 6)
    const tau = 0.15
    const out = applyFilter(c, w.T, 'delay', { tau })
    const y = synthesize(out, 6, w.T, [0.2, 0.55])
    expect(y[0]).toBeCloseTo(w.f(0.2 - tau), 5)
    expect(y[1]).toBeCloseTo(w.f(0.55 - tau), 5)
  })
  it('RC low-pass has magnitude 1/√2 at ω_c', () => {
    const [re, im] = filterResponse('lp', { wc: 25 }, 25)
    expect(Math.hypot(re, im)).toBeCloseTo(Math.SQRT1_2, 9)
  })
})
