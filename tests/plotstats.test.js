import { describe, it, expect } from 'vitest'
import { layerStats } from '../src/engine/plotstats.js'

describe('آمار نمودار', () => {
  it('پیوسته y=x روی [0,2]: مساحت ۲، میانگین ۱، RMS = √(4/3)', () => {
    const x = Array.from({ length: 2001 }, (_, i) => i / 1000)
    const s = layerStats({ x, y: x, kind: 'line' }, 0, 2)
    expect(s.area).toBeCloseTo(2, 4)
    expect(s.mean).toBeCloseTo(1, 4)
    expect(s.rms).toBeCloseTo(Math.sqrt(4 / 3), 3)
    expect(s.energy).toBeCloseTo(8 / 3, 3)
  })
  it('گسسته [1,2,3]: جمع ۶، میانگین ۲، RMS = √(14/3)', () => {
    const s = layerStats({ x: [0, 1, 2], y: [1, 2, 3], kind: 'stem' }, -1, 5)
    expect(s.area).toBe(6)
    expect(s.mean).toBe(2)
    expect(s.rms).toBeCloseTo(Math.sqrt(14 / 3), 8)
    expect(s.max).toBe(3)
  })
  it('فقط نقاط داخل بازه‌ی دیده‌شده و بدون NaN شمرده می‌شوند', () => {
    const s = layerStats({ x: [0, 1, 2, 3], y: [5, NaN, 7, 9], kind: 'dots' }, 0, 2)
    expect(s.n).toBe(2)
    expect(s.min).toBe(5)
    expect(s.max).toBe(7)
    expect(layerStats({ x: [0], y: [1], kind: 'line' }, 5, 6)).toBeNull()
  })
})
