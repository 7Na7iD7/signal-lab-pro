import { compileSystem } from '../expr.js'

export const CT_RANGE = [-8, 8]

export const DT_RANGE = [-14, 14]

export const memo = new WeakMap()

export function gridCache(xf, key, build) {
  let m = memo.get(xf)
  if (!m) {
    m = {}
    memo.set(xf, m)
  }
  if (!m[key]) m[key] = build()
  return m[key]
}

export const H_DIFF = 1e-3

export const H_INT = 0.004

export const L_INT = 30

export function makeEnv(xf, domain) {
  const f = { x: t => xf(t) }
  if (domain === 'ct') {
    f.dx = t => (xf(t) - xf(t - H_DIFF)) / H_DIFF
    f.ix = t => {
      const g = gridCache(xf, 'ix', () => {
        const n = Math.round((2 * L_INT) / H_INT) + 1
        const c = new Float64Array(n)
        let prev = xf(-L_INT)
        for (let i = 1; i < n; i++) {
          const v = xf(-L_INT + i * H_INT)
          c[i] = c[i - 1] + ((prev + v) / 2) * H_INT
          prev = v
        }
        return c
      })
      if (t <= -L_INT) return 0
      const pos = (t + L_INT) / H_INT
      const i = Math.min(g.length - 2, Math.floor(pos))
      const fr = pos - i
      return g[i] * (1 - fr) + g[i + 1] * fr
    }
  } else {
    f.sx = n => {
      const g = gridCache(xf, 'sx', () => {
        const lo = -400
        const hi = 400
        const c = new Float64Array(hi - lo + 1)
        let acc = 0
        for (let k = lo; k <= hi; k++) {
          acc += xf(k)
          c[k - lo] = acc
        }
        return { c, lo, hi }
      })
      const i = Math.round(n)
      if (i < g.lo) return 0
      return g.c[Math.min(i, g.hi) - g.lo]
    }
  }
  return f
}

export function exprSystem(id, name, src, domain, extra = {}) {
  const compiled = compileSystem(src, {})
  return {
    id,
    name,
    src,
    domain,
    apply: xf => {
      const f = makeEnv(xf, domain)
      return t => compiled.fn({ t, p: {}, f })
    },
    ...extra
  }
}

export const CT_SYSTEMS = [
  ['ct-affine', 'y = 2x + 1', '2*x(t)+1'],
  ['ct-affine-delay', 'y = 2x(t−1) + 1', '2*x(t-1)+1'],
  ['ct-affine-adv', 'y = 2x(t+1) + 1', '2*x(t+1)+1'],
  ['ct-square', 'y = x²', 'x(t)^2'],
  ['ct-scale', 'y = 3x', '3*x(t)'],
  ['ct-p9', 'y = 4x²(t) + √x(t) + x(t)/2', '4*x(t)^2+sqrt(x(t))+x(t)/2'],
  ['ct-diff', 'y = dx/dt', 'dx(t)'],
  ['ct-int', 'y = ∫x dt', 'ix(t)'],
  ['ct-tvary', 'y = 2x(t−1) + t', '2*x(t-1)+t'],
  ['ct-rational', 'y = x / (x − 5)', 'x(t)/(x(t)-5)'],
  ['ct-rev', 'y = x(−t)', 'x(-t)'],
  ['ct-scalet', 'y = x(2t)', 'x(2*t)'],
  ['ct-tx', 'y = t·x(t)', 't*x(t)'],
  ['ct-avg', 'y = (x(t) + x(t−1)) / 2', '(x(t)+x(t-1))/2']
].map(([id, name, src]) => exprSystem(id, name, src, 'ct'))
