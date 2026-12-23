import { describe, it, expect } from 'vitest'
import { sweepResponse, MODELS } from '../src/engine/phys.js'
import { buildGraph } from '../src/engine/blockgraph.js'

describe('سیستم‌های فیزیکی', () => {
  it('انتگرال‌گیر: پله ← y = −t/τ', () => {
    const r = sweepResponse('integ', 'step', { R: 1, C: 1, k: 5 }),
      i = r.ts.findIndex(t => t >= 2)
    expect(r.cur[i]).toBeCloseTo(-r.ts[i], 1)
  })
  it('مشتق‌گیر: شیب ← خروجی ثابت −τ', () => {
    const r = sweepResponse('diff', 'ramp', { R: 2, C: 0.5, k: 5 })
    expect(r.cur[80]).toBeCloseTo(-1, 2)
  })
  it('مقاومت و فنر: بهره‌ی 1/a؛ سطح ۲۴×۱۰۰', () => {
    const r = sweepResponse('res', 'step', { R: 4, C: 1, k: 5 })
    expect(r.cur[99]).toBeCloseTo(0.25, 8)
    expect(r.z.length).toBe(24)
    expect(r.z[0].length).toBe(100)
    expect(MODELS.spring.run([10], [0], 5)[0]).toBe(2)
  })
  it('گراف بلوکی عملگرها: ∫ و d/dt و بهره‌ی منفی', () => {
    const g = buildGraph('single', [MODELS.integ.expr(0.5)], false)
    expect(g.nodes.map(n => n.label)).toEqual(expect.arrayContaining(['∫ dt', '-2']))
    expect(g.nodes.find(n => n.label === '∫ dt').ins).toEqual([g.X])
    expect(buildGraph('single', ['dx(t)'], false).nodes.some(n => n.label === 'd/dt')).toBe(true)
  })
})
