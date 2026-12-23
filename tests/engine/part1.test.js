import { describe, it, expect } from 'vitest'
import { compileSignal, parse, ExprError } from '../../src/engine/expr.js'
import { buildSignal, signalMetrics, defaultParams } from '../../src/engine/signals.js'
import {
  ALL_SYSTEMS,
  CT_SYSTEMS,
  DT_SYSTEMS,
  analyze,
  customSystem,
  series,
  parallel,
  summary
} from '../../src/engine/systems.js'

const st = o => ({ domain: 'ct', base: 'step', A: 1, t0: 0, flip: false, scale: 1, params: {}, ...o })

const expectProps = (sys, exp) => {
  const r = summary(analyze(sys))
  for (const k of Object.keys(exp)) expect(r[k], `${sys.name} · ${k}`).toBe(exp[k])
}

const byId = id => ALL_SYSTEMS.find(s => s.id === id)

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
  it('x/(x−5) : nonlinear and not BIBO stable', () =>
    expectProps(byId('ct-rational'), { linear: false, stable: false }))
  it('moving average : LTI, causal, stable', () =>
    expectProps(byId('ct-avg'), { lti: true, causal: true, stable: true, memoryless: false }))
  it('DT accumulator : LTI, causal, with memory, unstable', () =>
    expectProps(byId('dt-acc'), { lti: true, causal: true, memoryless: false, stable: false }))
  it('DT 2x²[n] : nonlinear and memoryless', () => expectProps(byId('dt-sq2'), { linear: false, memoryless: true }))
  it('DT x[n+1]−x[n] : non-causal', () => expectProps(byId('dt-fd'), { causal: false, linear: true }))
  it('DT x[2n] : time-varying', () => expectProps(byId('dt-dec'), { timeInvariant: false }))
  it('DT n·x[n] : time-varying', () => expectProps(byId('dt-mod'), { timeInvariant: false, linear: true }))
  it('custom expression system works', () =>
    expectProps(customSystem('x(t)+x(t-2)', 'ct'), { lti: true, causal: true }))
  it('series of two LTI is LTI, parallel with nonlinear is not linear', () => {
    expectProps(series(byId('ct-diff'), byId('ct-int')), { lti: true })
    expectProps(parallel(byId('ct-scale'), byId('ct-square')), { linear: false })
  })
  it('every catalog system analyses without throwing', () => {
    for (const s of [...CT_SYSTEMS, ...DT_SYSTEMS]) expect(() => analyze(s)).not.toThrow()
  })
})
