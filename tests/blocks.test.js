import { describe, it, expect } from 'vitest'
import { combine, parsePoly, roots, stepSim, polyTex, realization } from '../src/engine/blocks.js'
const P = (n, d) => ({ n: parsePoly(n), d: parsePoly(d) })

describe('نمودار بلوکی', () => {
  it('فیدبک واحد منفی روی 1/s → 1/(s+1)', () => {
    const t = combine('fb', P('1', '1 0'), P('1', '1'), -1)
    expect(t.n).toEqual([1])
    expect(t.d).toEqual([1, 1])
  })
  it('فیدبک مثبت: G/(1-GH)', () => expect(combine('fb', P('1', '1 0'), P('1', '1'), 1).d).toEqual([1, -1]))
  it('سری و موازی', () => {
    expect(combine('series', P('1', '1 1'), P('2', '1 2')).d).toEqual([1, 3, 2])
    const p = combine('parallel', P('1', '1 1'), P('1', '1 2'))
    expect(p.n).toEqual([2, 3])
    expect(p.d).toEqual([1, 3, 2])
  })
  it('ریشه‌ها: s²+3s+2 و s²+2s+5', () => {
    const rs = roots([1, 3, 2])
      .map(r => r[0])
      .sort((a, b) => a - b)
    expect(rs[0]).toBeCloseTo(-2, 6)
    expect(rs[1]).toBeCloseTo(-1, 6)
    const r = roots([1, 2, 5])
    expect(r[0][0]).toBeCloseTo(-1, 6)
    expect(Math.abs(r[0][1])).toBeCloseTo(2, 6)
  })
  it('پاسخ پله 1/(s+1) و مرتبه‌ی دوم بدون میرایی', () => {
    const ts = [0, 1, 2]
    stepSim([1], [1, 1], ts).forEach((y, i) => expect(y).toBeCloseTo(1 - Math.exp(-ts[i]), 5))
    expect(stepSim([1], [1, 0, 1], [Math.PI])[0]).toBeCloseTo(2, 4)
  })
  it('تحقق مستقیم و فرمت LaTeX', () => {
    expect(realization([2, 3], [2, 6, 4])).toEqual({ n: 2, a: [3, 2], b: [0, 1, 1.5] })
    expect(polyTex([1, -3, 0, 2])).toBe('s^{3} - 3s^{2} + 2')
  })
})
