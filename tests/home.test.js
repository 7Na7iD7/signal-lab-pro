import { describe, it, expect } from 'vitest'
import { SERIES, harmonics, partial, aliasOf } from '../src/app/Home/series.js'
import { WAVES } from '../src/engine/fourier/waves.js'

describe('سری‌های صفحه‌ی اصلی', () => {
  for (const s of SERIES) {
    it(`${s.id} به موج موتور فوریه همگراست`, () => {
      const wave = WAVES.find(w => w.id === s.id)
      const hs = harmonics(s, 200)
      for (const t of [0.1, 0.2, 0.33, 0.7, 0.85]) expect(partial(hs, t)).toBeCloseTo(wave.f(t, 1, {}), 2)
    })
  }
  it('بسامد مستعار', () => {
    expect(aliasOf(5, 8)).toBe(3)
    expect(aliasOf(5, 12)).toBe(5)
    expect(aliasOf(5, 4)).toBe(1)
  })
})
