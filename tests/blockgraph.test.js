import { describe, it, expect } from 'vitest'
import { buildGraph, layout, rhs } from '../src/engine/blockgraph.js'
const types = g => g.nodes.map(n => n.type)

describe('گراف بلوکی سیستم', () => {
  it('y = 2x(t−1) + 1 → تأخیر، بهره‌ی ۲، ثابت ۱، جمع‌کننده', () => {
    const g = buildGraph('single', [rhs('y = 2x(t-1) + 1')], false)
    expect(types(g).sort()).toEqual(['const', 'delay', 'gain', 'in', 'out', 'sum'].sort())
    expect(g.nodes.find(n => n.type === 'delay').label).toContain('1')
    expect(g.nodes.find(n => n.type === 'gain').label).toBe('2')
    expect(g.nodes.find(n => n.type === 'sum').signs).toEqual([1, 1])
  })
  it('تفریق علامت منفی می‌گیرد؛ x(t)^2 تابع توان است', () => {
    expect(buildGraph('single', ['x(t) - x(t-2)'], false).nodes.find(n => n.type === 'sum').signs).toEqual([1, -1])
    expect(types(buildGraph('single', ['x(t)^2'], false))).toContain('fn')
  })
  it('سری: ورودی بلوک دوم، خروجی اولی است؛ موازی: جمع‌کننده‌ی نهایی', () => {
    const s = buildGraph('series', ['2x(t)', 'x(t-1)'], false)
    const d = s.nodes.find(n => n.type === 'delay'),
      gn = s.nodes.find(n => n.type === 'gain')
    expect(d.ins).toEqual([gn.id])
    expect(types(buildGraph('parallel', ['2x(t)', 'x(t-1)'], false)).filter(t => t === 'sum').length).toBe(1)
  })
  it('چیدمان: هر یال از ستون کوچک‌تر به بزرگ‌تر می‌رود', () => {
    const g = buildGraph('single', ['2x(t-1) + 1'], false),
      L = layout(g.nodes)
    g.nodes.forEach(n => n.ins.forEach(s => expect(L.rank[s]).toBeLessThan(L.rank[n.id])))
  })
  it('عبارت نامعتبر → null', () => expect(buildGraph('single', ['2x('], false)).toBeNull())
})
