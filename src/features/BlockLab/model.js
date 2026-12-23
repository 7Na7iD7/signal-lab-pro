import { evalNested, parseBlock, nestedGraph } from '../../engine/nested.js'
import { combine, parsePoly, roots, stepSim, pmul, rootLocus } from '../../engine/blocks.js'

// Builds the overall transfer function, its poles/zeros and step response.
export function solve(s) {
  const { topo, sign } = s
  const G = { n: parsePoly(s.g1n), d: parsePoly(s.g1d) },
    H = { n: parsePoly(s.g2n), d: parsePoly(s.g2d) }
  let T, graph
  if (topo === 'nested') {
    try {
      const bk = Object.fromEntries(
        Object.entries(s.blocks || {})
          .map(([k, v]) => [k, parseBlock(v)])
          .filter(([, v]) => v)
      )
      const e = evalNested(s.expr, bk)
      T = e.tf
      graph = nestedGraph(e.ast)
    } catch (err) {
      return { err: 'عبارت یا بلوک‌ها معتبر نیست: ' + err.message }
    }
  } else {
    if (!G.n || !G.d || (topo !== 'direct' && (!H.n || !H.d)))
      return { err: 'ضرایب را با فاصله یا ویرگول بنویس، مثلاً «1 3 2» برای s²+3s+2.' }
    T = combine(topo, G, H, sign)
  }
  if (!T.d.length || Math.abs(T.d[0]) < 1e-12) return { err: 'مخرج صفر شد.' }
  const poles = roots(T.d),
    zeros = roots(T.n),
    stable = poles.every(p => p[0] < -1e-9)
  const rate = Math.min(...poles.map(p => Math.abs(p[0])).filter(v => v > 1e-6), 1e9)
  const Tm = stable && isFinite(rate) ? Math.min(60, Math.max(3, 5 / rate)) : 6
  const ts = Array.from({ length: 300 }, (_, i) => (i / 299) * Tm),
    ys0 = stepSim(T.n, T.d, ts)
  const dc = Math.abs(T.d.at(-1)) > 1e-12 ? T.n.at(-1) / T.d.at(-1) : null
  return { graph, T, poles, zeros, stable, ts, ys: ys0 && ys0.map(y => Math.max(-50, Math.min(50, y))), dc, G, H }
}
export function rootLocusItems(r, topo, sign) {
  if (topo !== 'fb' || r.err || !r.G || !r.H) return null
  const num = pmul(r.G.n, r.H.n),
    den = pmul(r.G.d, r.H.d)
  if (num.length > den.length) return null
  const Ks = Array.from({ length: 56 }, (_, i) => 0.02 * Math.pow(1000, i / 55)),
    br = rootLocus(num, den, Ks, sign),
    cols = ['hi', 'rose', 'green', 'violet']
  const items = br.map((b, i) => ({
    kind: 'line',
    x: b.map(p => p[0]),
    y: b.map(p => p[1]),
    z: Ks.slice(0, b.length).map(K => Math.log10(K)),
    color: cols[i % 4]
  }))
  const now = rootLocus(num, den, [1], sign).map(b => b[0])
  items.push({ kind: 'points', x: now.map(p => p[0]), y: now.map(p => p[1]), z: now.map(() => 0), color: 'amber' })
  return items
}
