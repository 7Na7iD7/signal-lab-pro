import { describe, it, expect } from 'vitest'
import { coefficients, parseTerms, xOf, helices, eulerSetup } from '../src/engine/eulerseries.js'
import { rootLocus } from '../src/engine/blocks.js'

describe('سه‌بعدی: مارپیچ‌های فوریه و مکان هندسی ریشه‌ها', () => {
  it('مجموع مارپیچ‌ها حقیقی است و برابر x(t)', () => {
    const T = parseTerms('0.7 2 30; 0.4 5 -60'),
      ts = Array.from({ length: 50 }, (_, i) => -1 + i / 25),
      hs = helices(coefficients(0.3, T), ts),
      x = xOf(0.3, T)
    ts.forEach((t, i) => {
      expect(hs.reduce((s, h) => s + h.im[i], 0)).toBeCloseTo(0, 9)
      expect(hs.reduce((s, h) => s + h.re[i], 0)).toBeCloseTo(x(t), 9)
    })
  })
  it('قطار پالس با K=8: مجموع کوتاه‌شده هنوز حقیقی است', () => {
    const E = eulerSetup('pulse', '0', '', 0.25),
      ts = [0.1, 0.3, 0.7],
      hs = helices(E.co, ts)
    ts.forEach((t, i) => expect(Math.abs(hs.reduce((s, h) => s + h.im[i], 0))).toBeLessThan(1e-9))
  })
  it('مکان هندسی G=1/(s(s+2)): دو شاخه، در K=2 ریشه‌ها −1±j', () => {
    const Ks = Array.from({ length: 60 }, (_, i) => 0.02 + (i * (3 - 0.02)) / 59),
      br = rootLocus([1], [1, 2, 0], Ks, -1)
    expect(br.length).toBe(2)
    const i = Ks.findIndex(K => K >= 2)
    expect(br[0][i][0]).toBeCloseTo(-1, 1)
    expect(Math.abs(br[0][i][1])).toBeGreaterThan(0.8)
    expect(br[0].at(-1)[0]).toBeCloseTo(-1, 1)
  })
  it('فیدبک مثبت: ریشه به سمت راست می‌رود (ناپایدار)', () => {
    const br = rootLocus([1], [1, 2, 0], [0.02, 1], 1)
    expect(Math.max(...br.map(b => b.at(-1)[0]))).toBeGreaterThan(0)
  })
})
