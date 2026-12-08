import { describe, it, expect } from 'vitest'
import { stepResponse, stepMetrics, expand, dcGain, unwrap } from '../src/engine/polezero.js'
const ts = Array.from({ length: 1001 }, (_, i) => i * 0.01)

describe('شاخص‌های پاسخ پله', () => {
  it('تک‌قطب -1: صعود ln9 ≈ 2.197، نشست ≈ 3.91، بدون فراجهش', () => {
    const m = stepMetrics(stepResponse([[-1, 0]], [], 1, ts), ts, 1)
    expect(m.rise).toBeCloseTo(2.197, 1)
    expect(m.settle).toBeCloseTo(3.91, 1)
    expect(m.overshoot).toBeLessThan(0.01)
  })
  it('مرتبه‌ی دوم ζ=0.2: فراجهش ≈ 52.7٪', () => {
    const p = expand([{ re: -0.2, im: Math.sqrt(1 - 0.04) }])
    const m = stepMetrics(stepResponse(p, [], dcGain(p, []), ts), ts, 1)
    expect(m.overshoot).toBeCloseTo(100 * Math.exp((-Math.PI * 0.2) / Math.sqrt(1 - 0.04)), 0)
  })
  it('unwrap پرش 2π را حذف می‌کند', () => {
    expect(unwrap([3, -3]).map(v => +v.toFixed(3))).toEqual([3, 3.283])
  })
})
