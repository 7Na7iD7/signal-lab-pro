import { parse } from './expr.js'

const NUM = n => n.k === 'num'
const NV = n => (NUM(n) ? n.v : n.k === 'neg' && NUM(n.x) ? -n.x.v : null)
const isT = n => n.k === 'id' && (n.n === 't' || n.n === 'n')
const f4 = v => String(+v.toFixed(4))
const OPS = { ix: '∫ dt', dx: 'd/dt', sx: 'Σ' }
export const rhs = name => String(name).replace(/^\s*y\s*(\(\s*[tn]\s*\)|\[\s*n\s*\])?\s*=\s*/, '')

export function toStr(n) {
  if (n.k === 'num') return f4(n.v)
  if (n.k === 'id') return n.n
  if (n.k === 'neg') return '−' + toStr(n.x)
  if (n.k === 'call') return `${n.n}(${n.a.map(toStr).join(',')})`
  return `${toStr(n.l)}${n.o === '-' ? '−' : n.o}${toStr(n.r)}`
}

function flat(n, sign, out) {
  if (n.k === 'bin' && (n.o === '+' || n.o === '-')) {
    flat(n.l, sign, out)
    flat(n.r, n.o === '-' ? -sign : sign, out)
  } else if (n.k === 'neg') flat(n.x, -sign, out)
  else out.push({ sign, node: n })
}

export function buildGraph(kind, srcs, dt = false) {
  let asts
  try {
    asts = srcs.filter(Boolean).map(s => parse(s))
  } catch {
    return null
  }
  const nodes = []
  const add = (type, label, ins = [], extra = {}) => (
    nodes.push({ id: nodes.length, type, label, ins, ...extra }), nodes.length - 1
  )
  const X = add('in', dt ? 'x[n]' : 'x(t)')
  const tap = (a, src) => {
    if (!a || isT(a)) return src
    if (a.k === 'bin' && (a.o === '-' || a.o === '+') && isT(a.l) && NUM(a.r)) {
      const c = a.o === '-' ? a.r.v : -a.r.v
      return add('delay', c > 0 ? (dt ? `z^−${f4(c)}` : `تأخیر ${f4(c)}`) : dt ? `z^+${f4(-c)}` : `پیشروی ${f4(-c)}`, [
        src
      ])
    }
    if (a.k === 'neg' && isT(a.x)) return add('delay', 'برعکس‌سازی زمان', [src])
    if (a.k === 'bin' && a.o === '*' && ((isT(a.l) && NUM(a.r)) || (isT(a.r) && NUM(a.l))))
      return add('delay', `مقیاس زمان ×${f4(NUM(a.r) ? a.r.v : a.l.v)}`, [src])
    return add('delay', `x(${toStr(a)})`, [src])
  }
  const go = (n, src) => {
    switch (n.k) {
      case 'num':
        return add('const', f4(n.v))
      case 'id':
        return isT(n) ? add('time', n.n) : n.n === 'x' ? src : add('const', n.n)
      case 'neg':
        return add('gain', '−1', [go(n.x, src)])
      case 'bin': {
        if (n.o === '+' || n.o === '-') {
          const t = []
          flat(n, 1, t)
          return add(
            'sum',
            'Σ',
            t.map(q => go(q.node, src)),
            { signs: t.map(q => q.sign) }
          )
        }
        if (n.o === '*') {
          if (NV(n.l) !== null) return add('gain', f4(NV(n.l)), [go(n.r, src)])
          if (NV(n.r) !== null) return add('gain', f4(NV(n.r)), [go(n.l, src)])
          return add('mul', '×', [go(n.l, src), go(n.r, src)])
        }
        if (n.o === '/')
          return NUM(n.r)
            ? add('gain', '1/' + f4(n.r.v), [go(n.l, src)])
            : add('div', '÷', [go(n.l, src), go(n.r, src)])
        return NUM(n.r) ? add('fn', `( )^${f4(n.r.v)}`, [go(n.l, src)]) : add('pow', '^', [go(n.l, src), go(n.r, src)])
      }
      default:
        if (n.n === 'x') return tap(n.a[0], src)
        if (OPS[n.n]) return add('fn', OPS[n.n], [tap(n.a[0], src)])
        return add(
          'fn',
          `${n.n}( )`,
          n.a.map(a => go(a, src))
        )
    }
  }
  let out
  if (kind === 'series' && asts.length === 2) out = go(asts[1], go(asts[0], X))
  else if (kind === 'parallel' && asts.length === 2)
    out = add('sum', 'Σ', [go(asts[0], X), go(asts[1], X)], { signs: [1, 1] })
  else out = go(asts[0], X)
  add('out', dt ? 'y[n]' : 'y(t)', [out])
  return { nodes, X }
}

const isRound = t => t === 'sum' || t === 'mul' || t === 'div' || t === 'pow'
export const nodeW = n =>
  isRound(n.type)
    ? 30
    : n.type === 'gain'
      ? 54
      : n.type === 'in' || n.type === 'out'
        ? 56
        : Math.max(62, n.label.length * 8 + 26)

export function layout(nodes) {
  const rank = nodes.map(() => -1)
  const rk = i => (rank[i] >= 0 ? rank[i] : (rank[i] = nodes[i].ins.length ? 1 + Math.max(...nodes[i].ins.map(rk)) : 0))
  nodes.forEach((_, i) => rk(i))
  const R = Math.max(...rank),
    cols = Array.from({ length: R + 1 }, () => [])
  nodes.forEach((_, i) => cols[rank[i]].push(i))
  const y = nodes.map(() => 0)
  cols.forEach(c => c.forEach((i, k) => (y[i] = k * 70)))
  for (let s = 0; s < 3; s++)
    cols.forEach((c, r) => {
      if (!r) return
      const b = i => nodes[i].ins.reduce((a, j) => a + y[j], 0) / (nodes[i].ins.length || 1)
      c.sort((a, c2) => b(a) - b(c2))
      c.forEach((i, k) => (y[i] = k * 70))
    })
  const H = Math.max(...cols.map(c => c.length)) * 70
  cols.forEach(c => {
    const off = (H - c.length * 70) / 2
    c.forEach(i => (y[i] += off))
  })
  const cw = cols.map(c => Math.max(...c.map(i => nodeW(nodes[i]))))
  const cx = []
  let x = 24
  cw.forEach((w, r) => {
    cx[r] = x + w / 2
    x += w + 84
  })
  return { pos: nodes.map((n, i) => ({ x: cx[rank[i]], y: y[i] + 40, w: nodeW(n) })), rank, W: x - 84 + 24, H: H + 50 }
}
