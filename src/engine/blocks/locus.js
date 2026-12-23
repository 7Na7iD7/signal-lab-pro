import { padd } from './poly.js'
import { roots } from './roots.js'

export function rootLocus(num, den, Ks, sign = -1) {
  const poly = K =>
    padd(
      den,
      num.map(v => (sign < 0 ? K : -K) * v)
    )
  let prev = null
  const br = []
  for (const K of Ks) {
    const r = roots(poly(K))
    if (!r.length || (prev && r.length !== prev.length)) continue
    if (!prev) {
      r.forEach((p, i) => (br[i] = [p]))
      prev = r
      continue
    }
    const used = new Set(),
      next = []
    prev.forEach((p, i) => {
      let bj = -1,
        bd = Infinity
      r.forEach((q, j) => {
        if (used.has(j)) return
        const d = Math.hypot(q[0] - p[0], q[1] - p[1])
        if (d < bd) {
          bd = d
          bj = j
        }
      })
      used.add(bj)
      next[i] = r[bj]
      br[i].push(r[bj])
    })
    prev = next
  }
  return br
}
