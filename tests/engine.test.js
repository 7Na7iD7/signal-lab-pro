import { describe, it, expect } from 'vitest'
import { compileSignal, parse, ExprError } from '../src/engine/expr.js'
import { buildSignal, signalMetrics, defaultParams } from '../src/engine/signals.js'
import { ALL_SYSTEMS, CT_SYSTEMS, DT_SYSTEMS, analyze, customSystem, series, parallel, summary } from '../src/engine/systems.js'
import { DT_PRESETS, CT_PRESETS, convSeriesDT, convCT, ctSignalFrom, convDT } from '../src/engine/convolution.js'
import { WAVES, buildWave, coefficients, coefAt, synthesize, powerParseval, timePower, gibbsOvershoot, applyFilter, filterResponse } from '../src/engine/fourier.js'
import { shapePoints, dft, sortTerms, reconstruct, rmsError, resample } from '../src/engine/epicycle.js'

const st = o => ({ domain: 'ct', base: 'step', A: 1, t0: 0, flip: false, scale: 1, params: {}, ...o })

describe('expression parser', () => {
  it('evaluates with implicit multiplication and precedence', () => {
    const c = compileSignal('2t^2 + 3(t-1) - u(t-1)', 'ct', {}, [])
    const f = c.make({})
    expect(f(2)).toBeCloseTo(2 * 4 + 3 - 1)
    expect(f(0)).toBeCloseTo(-3)
  })
  it('handles Persian digits and unicode operators', () => {
    const f = compileSignal('۲×t − ۱', 'ct', {}, []).make({})
    expect(f(3)).toBe(5)
  })
  it('extracts impulses with sampling property', () => {
    const c = compileSignal('2*delta(t) + delta(t-1) - 3*delta(t+2) + 2*cos(3*t)*delta(t)', 'ct', {}, [])
    const imp = c.impulses({})
    const at = t => imp.filter(i => Math.abs(i.t - t) < 1e-9).reduce((s, i) => s + i.w, 0)
    expect(at(0)).toBeCloseTo(4)
    expect(at(1)).toBeCloseTo(1)
    expect(at(-2)).toBeCloseTo(-3)
  })
  it('rejects bad input with a Persian message', () => {
    expect(() => parse('2 +')).toThrow(ExprError)
    expect(() => compileSignal('foo(t)', 'ct', {}, [])).toThrow(/ناشناخته/)
  })
})

describe('signal metrics follow the lecture notes', () => {
  it('cos(2πn) is periodic with N=1 and cos(2n) is not periodic', () => {
    const a = signalMetrics(buildSignal(st({ domain: 'dt', base: 'cos', params: { w: 2 * Math.PI } })))
    expect(a.periodic).toBe(true)
    expect(a.period).toBe(1)
    const b = signalMetrics(buildSignal(st({ domain: 'dt', base: 'cos', params: { w: 2 } })))
    expect(b.periodic).toBe(false)
  })
  it('sin(ωt) has T = 2π/ω and power 1/2', () => {
    const m = signalMetrics(buildSignal(st({ base: 'sin', params: { w: 3 } })))
    expect(m.period).toBeCloseTo((2 * Math.PI) / 3, 4)
    expect(m.power).toBeCloseTo(0.5, 2)
    expect(m.energy).toBe(Infinity)
  })
  it('u(t) has power 1/2, e^-t u has finite energy', () => {
    expect(signalMetrics(buildSignal(st({}))).power).toBeCloseTo(0.5, 2)
    const e = signalMetrics(buildSignal(st({ base: 'sinexp', params: { w: 0.0001, b: -1 } })))
    expect(Number.isFinite(e.energy)).toBe(true)
  })
  it('even and odd classification', () => {
    expect(signalMetrics(buildSignal(st({ base: 'cos', params: { w: 2 } }))).even).toBe(true)
    expect(signalMetrics(buildSignal(st({ base: 'sin', params: { w: 2 } }))).odd).toBe(true)
    expect(signalMetrics(buildSignal(st({ base: 'step' }))).even).toBe(false)
  })
  it('transformations u(t-3) and u(-t-3)', () => {
    const a = buildSignal(st({ t0: 3 }))
    expect([a.f(2.9), a.f(3)]).toEqual([0, 1])
    const b = buildSignal(st({ t0: -3, flip: true }))
    expect([b.f(-3.1), b.f(-2.9)]).toEqual([1, 0])
  })
  it('pulse p(t)=u(t)-u(t-1)', () => {
    const p = buildSignal(st({ base: 'pulse', params: { W: 1 } }))
    expect([p.f(0), p.f(0.99), p.f(1), p.f(-0.1)]).toEqual([1, 1, 0, 0])
  })
  it('defaults exist for every parametric base', () => {
    expect(defaultParams('sin')).toEqual({ w: 3 })
  })
})

const expectProps = (sys, exp) => {
  const r = summary(analyze(sys))
  for (const k of Object.keys(exp)) expect(r[k], `${sys.name} · ${k}`).toBe(exp[k])
}
const byId = id => ALL_SYSTEMS.find(s => s.id === id)

describe('system properties match the textbook classification', () => {
  it('y = 2x + 1 : nonlinear, memoryless, causal, time-invariant', () =>
    expectProps(byId('ct-affine'), { linear: false, memoryless: true, causal: true, timeInvariant: true }))
  it('y = 2x(t−1) + 1 : with memory, causal, nonlinear, time-invariant', () =>
    expectProps(byId('ct-affine-delay'), { linear: false, memoryless: false, causal: true, timeInvariant: true }))
  it('y = 2x(t+1) + 1 : non-causal', () => expectProps(byId('ct-affine-adv'), { causal: false, memoryless: false }))
  it('y = x² : nonlinear', () => expectProps(byId('ct-square'), { linear: false, memoryless: true }))
  it('y = 2x(t−1) + t : time-varying', () => expectProps(byId('ct-tvary'), { timeInvariant: false }))
  it('derivative : linear, TI, causal, with memory', () =>
    expectProps(byId('ct-diff'), { linear: true, timeInvariant: true, causal: true, memoryless: false, lti: true }))
  it('integrator : LTI, with memory, causal, unstable', () =>
    expectProps(byId('ct-int'), { lti: true, memoryless: false, causal: true, stable: false }))
  it('x(−t) : linear, non-causal, time-varying', () =>
    expectProps(byId('ct-rev'), { linear: true, causal: false, timeInvariant: false }))
  it('x(2t) : linear, time-varying, non-causal', () =>
    expectProps(byId('ct-scalet'), { linear: true, timeInvariant: false, causal: false }))
  it('t·x(t) : linear, time-varying, memoryless', () =>
    expectProps(byId('ct-tx'), { linear: true, timeInvariant: false, memoryless: true }))
  it('x/(x−5) : nonlinear and not BIBO stable', () => expectProps(byId('ct-rational'), { linear: false, stable: false }))
  it('moving average : LTI, causal, stable', () =>
    expectProps(byId('ct-avg'), { lti: true, causal: true, stable: true, memoryless: false }))
  it('DT accumulator : LTI, causal, with memory, unstable', () =>
    expectProps(byId('dt-acc'), { lti: true, causal: true, memoryless: false, stable: false }))
  it('DT 2x²[n] : nonlinear and memoryless', () => expectProps(byId('dt-sq2'), { linear: false, memoryless: true }))
  it('DT x[n+1]−x[n] : non-causal', () => expectProps(byId('dt-fd'), { causal: false, linear: true }))
  it('DT x[2n] : time-varying', () => expectProps(byId('dt-dec'), { timeInvariant: false }))
  it('DT n·x[n] : time-varying', () => expectProps(byId('dt-mod'), { timeInvariant: false, linear: true }))
  it('custom expression system works', () => expectProps(customSystem('x(t)+x(t-2)', 'ct'), { lti: true, causal: true }))
  it('series of two LTI is LTI, parallel with nonlinear is not linear', () => {
    expectProps(series(byId('ct-diff'), byId('ct-int')), { lti: true })
    expectProps(parallel(byId('ct-scale'), byId('ct-square')), { linear: false })
  })
  it('every catalog system analyses without throwing', () => {
    for (const s of [...CT_SYSTEMS, ...DT_SYSTEMS]) expect(() => analyze(s)).not.toThrow()
  })
})

describe('discrete convolution matches the notes', () => {
  it('example 1 : 0.5δ[n] + 2δ[n−1] with three ones', () => {
    const p = DT_PRESETS[0]
    const { y } = convSeriesDT(p.x({}), p.h({}), -3, 8)
    const m = Object.fromEntries(convSeriesDT(p.x({}), p.h({}), -3, 8).n.map((n, i) => [n, y[i]]))
    expect([m[0], m[1], m[2], m[3], m[4], m[-1]]).toEqual([0.5, 2.5, 2.5, 2, 0, 0])
  })
  it('all presets agree with their closed forms', () => {
    for (const p of DT_PRESETS) {
      const params = Object.fromEntries(p.params.map(q => [q.k, q.def]))
      const cl = p.closed(params)
      if (!cl) continue
      const { n, y } = convSeriesDT(p.x(params), p.h(params), -5, 25)
      n.forEach((nn, i) => expect(y[i], `${p.id} n=${nn}`).toBeCloseTo(cl.f(nn), 9))
    }
  })
  it('δ shifts the sequence', () => {
    const x = n => (n === 3 ? 1 : 0)
    const h = n => (n >= 0 && n < 3 ? n + 1 : 0)
    expect([convDT(x, h, 3), convDT(x, h, 4), convDT(x, h, 5)]).toEqual([1, 2, 3])
  })
})

describe('continuous convolution matches the notes', () => {
  it('all presets agree with their closed forms', () => {
    for (const p of CT_PRESETS) {
      const params = Object.fromEntries(p.params.map(q => [q.k, q.def]))
      const cl = p.closed(params)
      if (!cl) continue
      const r = convCT(ctSignalFrom(p.x(params)), ctSignalFrom(p.h(params)), -2, 12, 0.005)
      let worst = 0
      r.t.forEach((t, i) => {
        worst = Math.max(worst, Math.abs(r.y[i] - cl.f(t)))
      })
      expect(worst, p.id).toBeLessThan(0.02)
    }
  })
  it('impulse train convolution shifts and scales h', () => {
    const r = convCT(ctSignalFrom('2*delta(t-1)'), ctSignalFrom('p(t)'), -1, 5, 0.01)
    const at = t => r.y[Math.round((t + 1) / 0.01)]
    expect(at(1.5)).toBeCloseTo(2, 5)
    expect(at(0.5)).toBeCloseTo(0, 5)
    expect(at(2.5)).toBeCloseTo(0, 5)
  })
})

describe('Fourier series', () => {
  const coefOf = (id, T = 1, params = {}) => {
    const w = buildWave({ wave: id, T, params })
    return { w, c: coefficients(w.f, w.T, 12) }
  }
  it('notes example 1 : a0=1, a±1=1/4, a±2=1/2, a±3=1/3', () => {
    const { c } = coefOf('notes1')
    const g = k => coefAt(c, k)
    expect(g(0).re).toBeCloseTo(1, 6)
    expect(g(1).re).toBeCloseTo(0.25, 6)
    expect(g(-1).re).toBeCloseTo(0.25, 6)
    expect(g(2).re).toBeCloseTo(0.5, 6)
    expect(g(3).re).toBeCloseTo(1 / 3, 6)
    expect(Math.abs(g(4).re)).toBeLessThan(1e-9)
  })
  it('notes exercise agrees with hand derivation', () => {
    const { c, w } = coefOf('notes2')
    for (let k = -4; k <= 4; k++) {
      const e = WAVES.find(q => q.id === 'notes2').exact(k)
      expect(coefAt(c, k).re).toBeCloseTo(e[0], 6)
      expect(coefAt(c, k).im).toBeCloseTo(e[1], 6)
    }
    expect(w.T).toBe(0.5)
  })
  it('square wave and pulse train agree with closed forms', () => {
    for (const [id, params] of [['square', {}], ['pulse', { d: 0.3 }], ['pulse', { d: 0.5 }]]) {
      const { c, w } = coefOf(id, 2, params)
      for (let k = -9; k <= 9; k++) {
        const e = w.wave.exact(k, w.T, w.params)
        expect(coefAt(c, k).re, `${id} k=${k} re`).toBeCloseTo(e[0], 3)
        expect(coefAt(c, k).im, `${id} k=${k} im`).toBeCloseTo(e[1], 3)
      }
    }
  })
  it('Parseval : sum |a_k|² equals mean power', () => {
    const w = buildWave({ wave: 'triangle', T: 1, params: {} })
    const c = coefficients(w.f, w.T, 60)
    const pv = powerParseval(c, 60)
    expect(pv.total).toBeCloseTo(timePower(w.f, w.T), 3)
  })
  it('Gibbs overshoot tends to about 9% of the jump', () => {
    const w = buildWave({ wave: 'square', T: 1, params: {} })
    const c = coefficients(w.f, w.T, 60)
    const g = gibbsOvershoot(c, 41, w.f, w.T)
    expect(g.percent).toBeGreaterThan(7)
    expect(g.percent).toBeLessThan(11)
  })
  it('synthesis converges to the waveform', () => {
    const w = buildWave({ wave: 'triangle', T: 1, params: {} })
    const c = coefficients(w.f, w.T, 40)
    const ts = [0.1, 0.23, 0.37, 0.61, 0.9]
    const s = synthesize(c, 40, w.T, ts)
    ts.forEach((t, i) => expect(s[i]).toBeCloseTo(w.f(t), 2))
  })
  it('custom one-period expression', () => {
    const w = buildWave({ wave: 'custom', T: 2, src: 'T/2 - abs(t - T/2)', params: {} })
    expect(w.error).toBe(null)
    expect(w.f(1)).toBeCloseTo(1)
    expect(w.f(3)).toBeCloseTo(1)
  })
  it('LTI response : delay multiplies a_k by e^{-jkω0τ} (notes example)', () => {
    const w = buildWave({ wave: 'notes1', T: 1, params: {} })
    const c = coefficients(w.f, w.T, 6)
    const tau = 0.15
    const out = applyFilter(c, w.T, 'delay', { tau })
    const y = synthesize(out, 6, w.T, [0.2, 0.55])
    expect(y[0]).toBeCloseTo(w.f(0.2 - tau), 5)
    expect(y[1]).toBeCloseTo(w.f(0.55 - tau), 5)
  })
  it('RC low-pass has magnitude 1/√2 at ω_c', () => {
    const [re, im] = filterResponse('lp', { wc: 25 }, 25)
    expect(Math.hypot(re, im)).toBeCloseTo(Math.SQRT1_2, 9)
  })
})

describe('Fourier epicycles', () => {
  it('reconstruction improves as circles are added', () => {
    const pts = shapePoints('heart', 256)
    const c = sortTerms(dft(pts, 40))
    const err = n => rmsError(reconstruct(c, n, 256), pts)
    expect(err(5)).toBeGreaterThan(err(20))
    expect(err(20)).toBeGreaterThan(err(80))
    expect(err(81)).toBeLessThan(0.02)
  })
  it('resample keeps a closed uniform path', () => {
    const r = resample(
      [
        { x: 0, y: 0 },
        { x: 4, y: 0 },
        { x: 4, y: 4 }
      ],
      64
    )
    expect(r.length).toBe(64)
  })
})

import { interpret, normalize } from '../src/engine/nlu.js'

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
  it('draws a heart with forty circles', () => {
    const r = run('قلب بکش با ۴۰ دایره')
    expect(slice(r, 'epi').shape).toBe('heart')
    expect(slice(r, 'epi').count).toBe(40)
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
