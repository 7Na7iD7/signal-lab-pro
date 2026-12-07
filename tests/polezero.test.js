import { describe, it, expect } from 'vitest'
import { expand, dcGain, stepResponse, freqResponse, isStable } from '../src/engine/polezero.js'

describe('قطب و صفر', () => {
  it('تک‌قطب -1: پاسخ پله 1 - e^-t', () => {
    const ys = stepResponse([[-1, 0]], [], 1, [0, 1, 3])
    ;[0, 1, 3].forEach((t, i) => expect(ys[i]).toBeCloseTo(1 - Math.exp(-t), 6))
  })
  it('مرتبه‌ی دوم مزدوج: به H(0) میل می‌کند و پایدار است', () => {
    const p = expand([{ re: -1, im: 4 }])
    const k = dcGain(p, [])
    expect(isStable(p)).toBe(true)
    expect(stepResponse(p, [], k, [30])[0]).toBeCloseTo(1, 4)
  })
  it('قطب سمت راست ناپایدار است', () => {
    expect(isStable(expand([{ re: 0.5, im: 2 }]))).toBe(false)
  })
  it('بزرگی تک‌قطب در w=1 برابر 1/√2', () => {
    expect(freqResponse([[-1, 0]], [], 1, [1])[0].mag).toBeCloseTo(Math.SQRT1_2, 6)
  })
})
