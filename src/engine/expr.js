import { unfa } from './format.js'

export class ExprError extends Error {}

const BUILTIN = {
  u: x => (x >= 0 ? 1 : 0),
  step: x => (x >= 0 ? 1 : 0),
  p: x => (x >= 0 && x < 1 ? 1 : 0),
  rect: x => (Math.abs(x) < 0.5 ? 1 : Math.abs(Math.abs(x) - 0.5) < 1e-12 ? 0.5 : 0),
  r: x => (x > 0 ? x : 0),
  ramp: x => (x > 0 ? x : 0),
  tri: x => Math.max(0, 1 - Math.abs(x)),
  sinc: x => (Math.abs(x) < 1e-12 ? 1 : Math.sin(Math.PI * x) / (Math.PI * x)),
  sin: Math.sin,
  cos: Math.cos,
  tan: Math.tan,
  asin: Math.asin,
  acos: Math.acos,
  atan: Math.atan,
  sinh: Math.sinh,
  cosh: Math.cosh,
  tanh: Math.tanh,
  exp: Math.exp,
  ln: Math.log,
  log10: Math.log10,
  sqrt: Math.sqrt,
  abs: Math.abs,
  sign: Math.sign,
  sgn: Math.sign,
  floor: Math.floor,
  ceil: Math.ceil,
  round: Math.round,
  mod: (a, b) => ((a % b) + b) % b,
  min: Math.min,
  max: Math.max,
  pow: Math.pow,
  atan2: Math.atan2,
  d: x => (Math.abs(x) < 1e-9 ? 1 : 0),
  delta: x => (Math.abs(x) < 1e-9 ? 1 : 0)
}

const CONST = { pi: Math.PI, e: Math.E, inf: Infinity }
const VARS = new Set(['t', 'n'])

function normalize(src) {
  return unfa(src)
    .replace(/×|·|⋅/g, '*')
    .replace(/÷/g, '/')
    .replace(/[−–—]/g, '-')
    .replace(/π/g, 'pi')
    .replace(/²/g, '^2')
    .replace(/³/g, '^3')
    .replace(/\*\*/g, '^')
    .replace(/[\[\]]/g, m => (m === '[' ? '(' : ')'))
    .replace(/‌/g, '')
}

function tokenize(src) {
  const out = []
  const re = /\s*(?:(\d+\.?\d*(?:[eE][+-]?\d+)?|\.\d+)|([A-Za-z_Ͱ-Ͽ][A-Za-z0-9_]*)|(.))/gy
  let m
  while (re.lastIndex < src.length && (m = re.exec(src))) {
    if (m[1] !== undefined) out.push({ k: 'num', v: parseFloat(m[1]) })
    else if (m[2] !== undefined) out.push({ k: 'id', v: m[2] })
    else if (m[3] !== undefined && m[3].trim()) {
      if (!'+-*/^(),'.includes(m[3])) throw new ExprError(`نماد نامعتبر «${m[3]}»`)
      out.push({ k: 'op', v: m[3] })
    }
  }
  return out
}

export function parse(source) {
  const toks = tokenize(normalize(source))
  if (!toks.length) throw new ExprError('عبارت خالی است')
  let i = 0
  const peek = () => toks[i]
  const isOp = v => toks[i] && toks[i].k === 'op' && toks[i].v === v
  const eat = v => {
    if (!isOp(v)) throw new ExprError(`به‌جای این‌جا «${v}» لازم است`)
    i++
  }
  const startsOperand = () => {
    const t = peek()
    return t && (t.k === 'num' || t.k === 'id' || (t.k === 'op' && t.v === '('))
  }
  function expr() {
    let l = term()
    while (isOp('+') || isOp('-')) {
      const o = toks[i++].v
      l = { k: 'bin', o, l, r: term() }
    }
    return l
  }
  function term() {
    let l = unary()
    for (;;) {
      if (isOp('*') || isOp('/')) {
        const o = toks[i++].v
        l = { k: 'bin', o, l, r: unary() }
      } else if (startsOperand()) l = { k: 'bin', o: '*', l, r: unary() }
      else break
    }
    return l
  }
  function unary() {
    if (isOp('-')) {
      i++
      return { k: 'neg', x: unary() }
    }
    if (isOp('+')) {
      i++
      return unary()
    }
    return power()
  }
  function power() {
    const b = primary()
    if (isOp('^')) {
      i++
      return { k: 'bin', o: '^', l: b, r: unary() }
    }
    return b
  }
  function primary() {
    const t = peek()
    if (!t) throw new ExprError('عبارت ناتمام است')
    if (t.k === 'num') {
      i++
      return { k: 'num', v: t.v }
    }
    if (t.k === 'id') {
      i++
      if (isOp('(')) {
        i++
        const a = []
        if (!isOp(')')) {
          a.push(expr())
          while (isOp(',')) {
            i++
            a.push(expr())
          }
        }
        eat(')')
        return { k: 'call', n: t.v, a }
      }
      return { k: 'id', n: t.v }
    }
    if (isOp('(')) {
      i++
      const e = expr()
      eat(')')
      return e
    }
    throw new ExprError(`نماد «${t.v}» این‌جا مجاز نیست`)
  }
  const ast = expr()
  if (i < toks.length) throw new ExprError(`بعد از پایان عبارت چیزی اضافه است: «${toks[i].v}»`)
  return ast
}

function compileNode(node, opts) {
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

function hasDelta(node) {
  if (node.k === 'call') return node.n === 'delta' || node.n === 'd' || node.a.some(hasDelta)
  if (node.k === 'bin') return hasDelta(node.l) || hasDelta(node.r)
  if (node.k === 'neg') return hasDelta(node.x)
  return false
}

function flatten(node, sign, out) {
  if (node.k === 'bin' && node.o === '+') {
    flatten(node.l, sign, out)
    flatten(node.r, sign, out)
  } else if (node.k === 'bin' && node.o === '-') {
    flatten(node.l, sign, out)
    flatten(node.r, -sign, out)
  } else if (node.k === 'neg') flatten(node.x, -sign, out)
  else out.push({ sign, node })
}

const isDeltaCall = n => n.k === 'call' && (n.n === 'delta' || n.n === 'd')

function splitImpulses(ast) {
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

function rebuild(terms) {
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
