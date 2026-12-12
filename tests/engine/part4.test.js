import { describe, it, expect } from 'vitest'
import { interpret, normalize } from '../../src/engine/nlu.js'

describe('Persian assistant', () => {
  const run = t => interpret(t)
  const slice = (r, name) => r.patches.find(p => p.slice === name)?.patch
  it('normalizes Persian digits and letters', () => {
    expect(normalize('فرکانس ۵ و دامنه ۲')).toBe('فرکانس 5 و دامنه 2')
  })
  it('builds a sinusoid with parameters', () => {
    const r = run('سینوسی با فرکانس ۵ و دامنه ۲ نشان بده')
    expect(r.patches[0].tab).toBe('signals')
    expect(slice(r, 'sig').base).toBe('sin')
    expect(slice(r, 'sig').params.w).toBe(5)
    expect(slice(r, 'sig').A).toBe(2)
  })
  it('delays a step', () => {
    const p = slice(run('پله واحد با تاخیر ۳'), 'sig')
    expect(p.base).toBe('step')
    expect(p.t0).toBe(3)
  })
  it('opens a custom system', () => {
    const r = run('سیستم y = 2*x(t-1) + 1 را بررسی کن')
    expect(r.patches[0].tab).toBe('systems')
    expect(slice(r, 'sys').custom).toBe('2*x(t-1) + 1')
  })
  it('opens convolution example', () => {
    const r = run('کانولوشن مثال ۲ جزوه')
    expect(r.patches[0].tab).toBe('conv')
    expect(slice(r, 'conv').preset).toBe('notes-2')
  })
  it('sets harmonics and a filter and requests sound', () => {
    const r = run('موج مربعی با ۱۵ هارمونیک را از فیلتر پایین‌گذر عبور بده و بشنو')
    const p = slice(r, 'four')
    expect(p.wave).toBe('square')
    expect(p.N).toBe(15)
    expect(p.filter).toBe('lp')
    expect(r.play).toBe('output')
  })
  it('opens the code tab', () => {
    expect(run('پایتون').patches[0].tab).toBe('code')
    expect(run('open matlab').patches[0].tab).toBe('code')
  })
  it('switches theme and reports unknown input', () => {
    expect(run('تم روشن').patches[0].theme).toBe('light')
    expect(run('blah blah').ok).toBe(false)
  })
})
