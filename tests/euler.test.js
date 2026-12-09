import { describe, it, expect } from 'vitest'
import { parseTerms, coefficients, xOf, numericCoef, fmtC } from '../src/engine/eulerseries.js'

describe('ضرایب فوریه با اویلر', () => {
  it('مثال جزوه: 1 + ½cos + cos + ⅔cos → a0=1, a±1=¼, a±2=½, a±3=⅓', () => {
    const c = coefficients(1, parseTerms('0.5 1; 1 2; 0.6666666667 3'))
    expect(c.get(0).re).toBe(1); expect(c.get(1).re).toBeCloseTo(0.25, 9); expect(c.get(-2).re).toBeCloseTo(0.5, 9); expect(c.get(3).re).toBeCloseTo(1 / 3, 6)
  })
  it('sin θ = cos(θ−90°) → a₁ = −j/2 ، a₋₁ = +j/2', () => {
    const c = coefficients(0, parseTerms('1 1 -90'))
    expect(c.get(1).im).toBeCloseTo(-0.5, 9); expect(c.get(-1).im).toBeCloseTo(0.5, 9); expect(fmtC(c.get(1).re, c.get(1).im)).toBe('-0.5j')
  })
  it('انتگرال عددی با فرمول اویلر برای همه‌ی k یکی است', () => {
    const T = parseTerms('0.7 2 30; 0.4 5 -60'), c = coefficients(0.3, T), x = xOf(0.3, T)
    for (let k = -6; k <= 6; k++) { const n = numericCoef(x, k), e = c.get(k) || { re: 0, im: 0 }; expect(Math.hypot(n.re - e.re, n.im - e.im)).toBeLessThan(1e-6) }
  })
})
