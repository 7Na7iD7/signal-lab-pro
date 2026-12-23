export const trim = p => {
  let i = 0
  while (i < p.length - 1 && Math.abs(p[i]) < 1e-12) i++
  return p.slice(i)
}
export const padd = (a, b) => {
  const n = Math.max(a.length, b.length),
    o = Array(n).fill(0)
  a.forEach((v, i) => (o[n - a.length + i] += v))
  b.forEach((v, i) => (o[n - b.length + i] += v))
  return trim(o)
}
export const pmul = (a, b) => {
  const o = Array(a.length + b.length - 1).fill(0)
  a.forEach((x, i) => b.forEach((y, j) => (o[i + j] += x * y)))
  return trim(o)
}
export const pneg = a => a.map(v => -v)

export function parsePoly(s) {
  const v = String(s)
    .split(/[\s,;]+/)
    .filter(Boolean)
    .map(Number)
  return v.length && v.every(Number.isFinite) ? trim(v) : null
}

export function combine(topo, G, H, sign = -1) {
  if (topo === 'series') return { n: pmul(G.n, H.n), d: pmul(G.d, H.d) }
  if (topo === 'parallel') return { n: padd(pmul(G.n, H.d), pmul(H.n, G.d)), d: pmul(G.d, H.d) }
  if (topo === 'fb') return { n: pmul(G.n, H.d), d: padd(pmul(G.d, H.d), (sign < 0 ? x => x : pneg)(pmul(G.n, H.n))) }
  return G
}
const num4 = v => String(+v.toFixed(4))
export function polyTex(c, v = 's') {
  const n = c.length - 1,
    parts = []
  c.forEach((k, i) => {
    if (Math.abs(k) < 1e-12) return
    const p = n - i,
      mag = Math.abs(k),
      co = mag === 1 && p > 0 ? '' : num4(mag),
      pw = p === 0 ? '' : p === 1 ? v : `${v}^{${p}}`
    parts.push((parts.length ? (k < 0 ? ' - ' : ' + ') : k < 0 ? '-' : '') + co + pw)
  })
  return parts.join('') || '0'
}

export function realization(num, den) {
  num = trim(num)
  den = trim(den)
  const n = den.length - 1,
    b = Array(n + 1).fill(0)
  num.forEach((v, i) => (b[n + 1 - num.length + i] = v / den[0]))
  return { n, a: den.slice(1).map(v => v / den[0]), b }
}
