import { describe, it, expect } from 'vitest'
import { parseTerms, coefficients, xOf, numericCoef, fmtC } from '../src/engine/eulerseries.js'

describe('ضرایب فوریه با اویلر', () => {
  it('مثال جزوه: 1 + ½cos + cos + ⅔cos → a0=1, a±1=¼, a±2=½, a±3=⅓', () => {
    const c = coefficients(1, parseTerms('0.5 1; 1 2; 0.6666666667 3'))
    expect(c.get(0).re).toBe(1)
    expect(c.get(1).re).toBeCloseTo(0.25, 9)
    expect(c.get(-2).re).toBeCloseTo(0.5, 9)
    expect(c.get(3).re).toBeCloseTo(1 / 3, 6)
  })
  it('sin θ = cos(θ−90°) → a₁ = −j/2 ، a₋₁ = +j/2', () => {
    const c = coefficients(0, parseTerms('1 1 -90'))
    expect(c.get(1).im).toBeCloseTo(-0.5, 9)
    expect(c.get(-1).im).toBeCloseTo(0.5, 9)
    expect(fmtC(c.get(1).re, c.get(1).im)).toBe('-0.5j')
  })
  it('انتگرال عددی با فرمول اویلر برای همه‌ی k یکی است', () => {
    const T = parseTerms('0.7 2 30; 0.4 5 -60'),
      c = coefficients(0.3, T),
      x = xOf(0.3, T)
    for (let k = -6; k <= 6; k++) {
      const n = numericCoef(x, k),
        e = c.get(k) || { re: 0, im: 0 }
      expect(Math.hypot(n.re - e.re, n.im - e.im)).toBeLessThan(1e-6)
    }
  })
})

import { pulseCoef, sawCoef } from '../src/engine/eulerseries.js'
import { evalNested, parseBlock, nestedGraph } from '../src/engine/nested.js'
import { parse } from '../src/engine/expr.js'

describe('اشتقاق انتگرالی', () => {
  it('قطار پالس: فرمول بسته با انتگرال عددی یکی است', () => {
    const d = 0.3,
      x = t => (t < d ? 1 : 0)
    for (let k = -5; k <= 5; k++) {
      const n = numericCoef(x, k, 40000),
        c = pulseCoef(k, d)
      expect(Math.hypot(n.re - c.re, n.im - c.im)).toBeLessThan(2e-4)
    }
  })
  it('دندانه‌ای: a_k = j/(2πk) و a_0 = 1/2', () => {
    for (let k = -4; k <= 4; k++) {
      const n = numericCoef(t => t, k, 40000),
        c = sawCoef(k)
      expect(Math.hypot(n.re - c.re, n.im - c.im)).toBeLessThan(2e-4)
    }
  })
  it('شکل صفحه‌ی ۹: fb(G1(G2+G3)+G4G5, G6) با بلوک‌های واحد = 3/4 و فقط یک یال برگشتی', () => {
    const bk = Object.fromEntries(['G1', 'G2', 'G3', 'G4', 'G5', 'G6'].map(k => [k, parseBlock('1|1')]))
    const e = evalNested('fb(G1*(G2+G3)+G4*G5,G6)', bk)
    expect(e.tf.n).toEqual([3])
    expect(e.tf.d).toEqual([4])
    const g = nestedGraph(parse('fb(G1*(G2+G3)+G4*G5,G6)'))
    expect(g.nodes.filter(n => n.back).length).toBe(1)
    expect(['G1', 'G2', 'G3', 'G4', 'G5', 'G6'].every(l => g.nodes.some(n => n.label === l))).toBe(true)
  })
})
