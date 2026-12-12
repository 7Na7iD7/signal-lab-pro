import { VARS, CONST, ExprError, BUILTIN } from './errors.js'

export function compileNode(node, opts) {
  const { params = {}, funcs = [] } = opts
  const fset = new Set(funcs)
  const rec = n => compileNode(n, opts)
  switch (node.k) {
    case 'num': {
      const v = node.v
      return () => v
    }
    case 'id': {
      const n = node.n
      if (VARS.has(n)) return s => s.t
      if (Object.prototype.hasOwnProperty.call(params, n)) return s => s.p[n]
      if (n in CONST) {
        const v = CONST[n]
        return () => v
      }
      if (fset.has(n)) throw new ExprError(`«${n}» یک تابع است؛ به‌شکل ${n}(t) بنویس`)
      throw new ExprError(`متغیر ناشناخته «${n}»`)
    }
    case 'neg': {
      const f = rec(node.x)
      return s => -f(s)
    }
    case 'bin': {
      const l = rec(node.l)
      const r = rec(node.r)
      switch (node.o) {
        case '+':
          return s => l(s) + r(s)
        case '-':
          return s => l(s) - r(s)
        case '*':
          return s => l(s) * r(s)
        case '/':
          return s => l(s) / r(s)
        default:
          return s => Math.pow(l(s), r(s))
      }
    }
    case 'call': {
      const n = node.n
      const args = node.a.map(rec)
      if (fset.has(n)) {
        if (args.length !== 1) throw new ExprError(`تابع ${n} یک آرگومان می‌گیرد`)
        const a0 = args[0]
        return s => s.f[n](a0(s))
      }
      if (Object.prototype.hasOwnProperty.call(params, n) || VARS.has(n)) {
        if (args.length !== 1) throw new ExprError(`«${n}» متغیر است، نه تابع`)
        const a0 = args[0]
        const base = VARS.has(n) ? s => s.t : s => s.p[n]
        return s => base(s) * a0(s)
      }
      const fn = BUILTIN[n]
      if (!fn) throw new ExprError(`تابع ناشناخته «${n}»`)
      return s => fn(...args.map(a => a(s)))
    }
    default:
      throw new ExprError('گره نامعتبر')
  }
}

export function hasDelta(node) {
  if (node.k === 'call') return node.n === 'delta' || node.n === 'd' || node.a.some(hasDelta)
  if (node.k === 'bin') return hasDelta(node.l) || hasDelta(node.r)
  if (node.k === 'neg') return hasDelta(node.x)
  return false
}

export function flatten(node, sign, out) {
  if (node.k === 'bin' && node.o === '+') {
    flatten(node.l, sign, out)
    flatten(node.r, sign, out)
  } else if (node.k === 'bin' && node.o === '-') {
    flatten(node.l, sign, out)
    flatten(node.r, -sign, out)
  } else if (node.k === 'neg') flatten(node.x, -sign, out)
  else out.push({ sign, node })
}

export const isDeltaCall = n => n.k === 'call' && (n.n === 'delta' || n.n === 'd')

export function splitImpulses(ast) {
  const terms = []
  flatten(ast, 1, terms)
  const smooth = []
  const imp = []
  for (const { sign, node } of terms) {
    if (!hasDelta(node)) {
      smooth.push({ sign, node })
      continue
    }
    if (isDeltaCall(node)) {
      imp.push({ sign, coef: { k: 'num', v: 1 }, arg: node.a[0] })
    } else if (node.k === 'bin' && node.o === '*' && isDeltaCall(node.r) && !hasDelta(node.l)) {
      imp.push({ sign, coef: node.l, arg: node.r.a[0] })
    } else if (node.k === 'bin' && node.o === '*' && isDeltaCall(node.l) && !hasDelta(node.r)) {
      imp.push({ sign, coef: node.r, arg: node.l.a[0] })
    } else throw new ExprError('ضربه δ را فقط به‌صورت جمله‌ی جمعی و ضرب‌شده در یک عبارت بنویس')
  }
  return { smooth, imp }
}
