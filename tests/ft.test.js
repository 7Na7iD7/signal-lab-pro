import { describe, it, expect } from 'vitest'
import { ftSig, ftNumeric, aliasFreq, amSpectrum } from '../src/engine/ft.js'

describe('تبدیل فوریه و نمونه‌برداری', () => {
  it('مستطیل به عرض W: X(0)=W و صفر اول در ω=2π/W', () => {
    const [a, b] = ftNumeric(t => ftSig('rect', 2, t), [0, Math.PI])
    expect(a.mag).toBeCloseTo(2, 1)
    expect(b.mag).toBeLessThan(0.02)
  })
  it('نمایی: |X(jω)|=1/√(1/W²+ω²)', () => {
    const [r] = ftNumeric(t => ftSig('exp', 1, t), [1], 30)
    expect(r.mag).toBeCloseTo(Math.SQRT1_2, 2)
  })
  it('گاوسی: X(0)=σ√(2π)', () => {
    expect(ftNumeric(t => ftSig('gauss', 2, t), [0])[0].mag).toBeCloseTo(Math.sqrt(2 * Math.PI), 2)
  })
  it('aliasing: ۷هرتز با fs=8 مثل ۱هرتز است؛ ۳هرتز تغییر نمی‌کند', () => {
    expect(aliasFreq(7, 8)).toBeCloseTo(1)
    expect(aliasFreq(3, 8)).toBeCloseTo(3)
  })
  it('طیف AM: حامل و دو کناره', () => {
    expect(amSpectrum(20, 2, 0.8)).toEqual([{ f: 18, a: 0.4 }, { f: 20, a: 1 }, { f: 22, a: 0.4 }])
  })
})
