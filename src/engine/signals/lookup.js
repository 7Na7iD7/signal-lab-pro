import { affine } from '../format.js'
import { compileSignal, ExprError } from '../expr.js'
import { BASES } from './bases.js'
import { step } from './basics.js'

export const baseById = id => BASES.find(b => b.id === id) || BASES[0]

export const defaultParams = id =>
  Object.fromEntries(baseById(id).params.map(p => [p.k, p.def]))

export const SIGNAL_PRESETS = [
  { name: '۲u(t)', base: 'step', A: 2, t0: 0, flip: false, scale: 1 },
  { name: 'u(−t)', base: 'step', A: 1, t0: 0, flip: true, scale: 1 },
  { name: 'u(t − 3)', base: 'step', A: 1, t0: 3, flip: false, scale: 1 },
  { name: 'u(−t − 3)', base: 'step', A: 1, t0: -3, flip: true, scale: 1 },
  { name: 'p(t) = u(t) − u(t−1)', base: 'pulse', A: 1, t0: 0, flip: false, scale: 1, params: { W: 1 } },
  { name: 'sin(ωt)·u(t)', base: 'sinstep', A: 1, t0: 0, flip: false, scale: 1, params: { w: 3 } },
  { name: 'e^(bt)', base: 'exp', A: 1, t0: 0, flip: false, scale: 1, params: { b: 0.4 } },
  { name: 'e^((a+jb)t)', base: 'cexp', A: 1, t0: 0, flip: false, scale: 1, params: { a: -0.1, w: 3 } }
]

export const CUSTOM_PRESETS = [
  { name: '۲δ(t) + δ(t−1) − ۳δ(t+2)', src: '2*delta(t) + delta(t-1) - 3*delta(t+2)' },
  { name: '۲cos(ωt)·δ(t)', src: '2*cos(3*t)*delta(t)' },
  { name: 'u(t) + 2u(t−1) − 2u(t−2) − u(t−3)', src: 'u(t) + 2*u(t-1) - 2*u(t-2) - u(t-3)' },
  { name: 'sin(ωt)·e^(0.5t)·u(t)', src: 'sin(3*t)*exp(0.4*t)*u(t)' },
  { name: 'sin(ωt)·r(t)·u(t)', src: 'sin(6*t)*t*u(t)' },
  { name: 'cos(2n)', src: 'cos(2*n)' }
]

export function buildSignal(st) {
  const base = baseById(st.base)
  const params = { ...defaultParams(st.base), ...(st.params || {}) }
  const sigma = (st.flip ? -1 : 1) * st.scale
  const dt = st.domain === 'dt'
  const shift = dt ? Math.round(st.t0) : st.t0
  const A = st.A

  if (base.custom) {
    try {
      const c = compileSignal(st.src || '0', st.domain, { A, a: A }, [])
      const p = { A, a: A }
      const g = c.make(p)
      const imps = dt ? [] : c.impulses(p)
      return {
        domain: st.domain,
        f: g,
        impulses: imps,
        label: st.src,
        complex: false
      }
    } catch (e) {
      return {
        domain: st.domain,
        f: () => 0,
        impulses: [],
        label: '',
        complex: false,
        error: e instanceof ExprError ? e.message : 'عبارت نامعتبر است'
      }
    }
  }

  const arg = t => sigma * (t - shift)

  if (base.impulse) {
    if (dt) {
      const f = n => (Math.abs(arg(n)) < 1e-9 ? A : 0)
      return { domain: 'dt', f, impulses: [], label: labelOf(st, base, sigma, shift), complex: false }
    }
    const t0 = shift
    return {
      domain: 'ct',
      f: () => 0,
      impulses: [{ t: t0, w: A / Math.abs(sigma) }],
      label: labelOf(st, base, sigma, shift),
      complex: false
    }
  }

  const f = t => A * base.f(arg(t), params)
  const out = {
    domain: st.domain,
    f,
    impulses: [],
    label: labelOf(st, base, sigma, shift),
    complex: !!base.complex
  }
  if (base.complex) out.fim = t => A * base.fim(arg(t), params)
  return out
}

export function labelOf(st, base, sigma, shift) {
  const v = st.domain === 'dt' ? 'n' : 't'
  const inner = affine(sigma, -sigma * shift).replace(/t/g, v)
  const a = Math.abs(st.A - 1) < 1e-9 ? '' : st.A === -1 ? '−' : String(+st.A.toFixed(2)).replace('-', '−') + '·'
  const br = st.domain === 'dt' ? ['[', ']'] : ['(', ')']
  const map = {
    step: `u${br[0]}${inner}${br[1]}`,
    pulse: `p${br[0]}${inner}${br[1]}`,
    impulse: `δ${br[0]}${inner}${br[1]}`,
    exp: `e^(${st.params?.b ?? 0.4}·${inner})`,
    sin: `sin(${st.params?.w ?? 3}·(${inner}))`,
    cos: `cos(${st.params?.w ?? 3}·(${inner}))`,
    ramp: `r${br[0]}${inner}${br[1]}`,
    sinstep: `sin(${st.params?.w ?? 3}·(${inner}))·u(${inner})`,
    sinexp: `e^(${st.params?.b ?? -0.35}·(${inner}))·sin(${st.params?.w ?? 4}·(${inner}))·u(${inner})`,
    sinc: `sinc${br[0]}${inner}${br[1]}`,
    tri: `Λ${br[0]}${inner}${br[1]}`,
    cexp: `e^((${st.params?.a ?? -0.1}+j${st.params?.w ?? 3})·(${inner}))`
  }
  return a + (map[base.id] || base.tex)
}
