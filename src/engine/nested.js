// ترکیب تودرتوی بلوک‌ها: * سری، + موازی، - تفاضل، fb(G,H) فیدبک منفی، fbp(G,H) فیدبک مثبت
import { parse } from './expr.js'
import { padd, pmul, parsePoly } from './blocks.js'

export function parseBlock(s) {
  const [n, d] = String(s).split('|'), N = parsePoly(n), D = parsePoly(d ?? '1')
  return N && D ? { n: N, d: D } : null
}
const ser = (a, b) => ({ n: pmul(a.n, b.n), d: pmul(a.d, b.d) })
const par = (a, b, s = 1) => ({ n: padd(pmul(a.n, b.d), pmul(b.n, a.d).map(v => v * s)), d: pmul(a.d, b.d) })
const fbk = (g, h, s) => ({ n: pmul(g.n, h.d), d: padd(pmul(g.d, h.d), pmul(g.n, h.n).map(v => v * s)) })

export function evalNested(src, blocks) {
  const ast = parse(src)
  const ev = n => {
    if (n.k === 'num') return { n: [n.v], d: [1] }
    if (n.k === 'id') { if (!blocks[n.n]) throw new Error(`بلوک ${n.n} تعریف نشده یا ضرایبش نامعتبر است`); return blocks[n.n] }
    if (n.k === 'bin' && n.o === '*') return ser(ev(n.l), ev(n.r))
    if (n.k === 'bin' && (n.o === '+' || n.o === '-')) return par(ev(n.l), ev(n.r), n.o === '-' ? -1 : 1)
    if (n.k === 'call' && (n.n === 'fb' || n.n === 'fbp')) return fbk(ev(n.a[0]), n.a[1] ? ev(n.a[1]) : { n: [1], d: [1] }, n.n === 'fb' ? 1 : -1)
    throw new Error('فقط * + - fb() fbp() و نام بلوک‌ها مجازند')
  }
  return { tf: ev(ast), ast }
}

// گراف بلوکی با یال برگشتی برای فیدبک (back: خروجی بلوک بازخورد → جمع‌کننده)
export function nestedGraph(ast) {
  const nodes = [], add = (type, label, ins = [], extra = {}) => (nodes.push({ id: nodes.length, type, label, ins, ...extra }), nodes.length - 1)
  const X = add('in', 'u')
  const go = (n, src) => {
    if (n.k === 'id') return add('delay', n.n, [src])
    if (n.k === 'num') return add('gain', String(n.v), [src])
    if (n.k === 'bin' && n.o === '*') return go(n.r, go(n.l, src))
    if (n.k === 'bin') return add('sum', 'Σ', [go(n.l, src), go(n.r, src)], { signs: [1, n.o === '-' ? -1 : 1] })
    const s = add('sum', 'Σ', [src], { signs: [1], back: [], bsign: n.n === 'fb' ? -1 : 1 }), g = go(n.a[0], s)
    nodes[s].back = [n.a[1] ? go(n.a[1], g) : add('gain', '1', [g])]
    return g
  }
  add('out', 'y', [go(ast, X)])
  return { nodes, X }
}
