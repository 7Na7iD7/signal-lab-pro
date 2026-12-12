import { parse } from './parse.js'
import { compileNode, splitImpulses } from './compileNode.js'
import { ExprError } from './errors.js'

export function rebuild(terms) {
  if (!terms.length) return { k: 'num', v: 0 }
  let acc = null
  for (const { sign, node } of terms) {
    if (acc === null) acc = sign > 0 ? node : { k: 'neg', x: node }
    else acc = { k: 'bin', o: sign > 0 ? '+' : '-', l: acc, r: node }
  }
  return acc
}

export function compileSignal(source, domain = 'ct', params = {}, funcs = []) {
  const ast = parse(source)
  const opts = { params, funcs }
  const mk = (fn, p) => t => fn({ t, p, f: {} })
  if (domain === 'dt') {
    const fn = compileNode(ast, opts)
    return {
      ast,
      impulses: [],
      make: p => mk(fn, p)
    }
  }
  const { smooth, imp } = splitImpulses(ast)
  const sfn = compileNode(rebuild(smooth), opts)
  const impC = imp.map(it => ({
    sign: it.sign,
    coef: compileNode(it.coef, opts),
    arg: compileNode(it.arg, opts)
  }))
  return {
    ast,
    make: p => mk(sfn, p),
    impulses: p => {
      const out = []
      for (const it of impC) {
        const c = it.arg({ t: 0, p, f: {} })
        const m = it.arg({ t: 1, p, f: {} }) - c
        if (Math.abs(m) < 1e-12) throw new ExprError('آرگومان δ باید به t وابسته باشد')
        const root = -c / m
        const w = (it.sign * it.coef({ t: root, p, f: {} })) / Math.abs(m)
        if (Math.abs(w) > 1e-12) out.push({ t: root, w })
      }
      return out
    }
  }
}

export function compileSystem(source, params = {}) {
  const ast = parse(source)
  const fn = compileNode(ast, { params, funcs: ['x', 'dx', 'ix', 'sx'] })
  const uses = new Set()
  const walk = n => {
    if (n.k === 'call') {
      uses.add(n.n)
      n.a.forEach(walk)
    } else if (n.k === 'bin') {
      walk(n.l)
      walk(n.r)
    } else if (n.k === 'neg') walk(n.x)
  }
  walk(ast)
  return { ast, fn, uses }
}

export function tryCompile(source, domain, params, funcs) {
  try {
    return { ok: compileSignal(source, domain, params, funcs) }
  } catch (e) {
    return { error: e instanceof ExprError ? e.message : 'عبارت نامعتبر است' }
  }
}
