// جبر چندجمله‌ای‌ها (ضرایب از بالاترین توان) و ترکیب بلوک‌ها: سری، موازی، فیدبک
export const trim = p => { let i = 0; while (i < p.length - 1 && Math.abs(p[i]) < 1e-12) i++; return p.slice(i) }
export const padd = (a, b) => { const n = Math.max(a.length, b.length), o = Array(n).fill(0); a.forEach((v, i) => (o[n - a.length + i] += v)); b.forEach((v, i) => (o[n - b.length + i] += v)); return trim(o) }
export const pmul = (a, b) => { const o = Array(a.length + b.length - 1).fill(0); a.forEach((x, i) => b.forEach((y, j) => (o[i + j] += x * y))); return trim(o) }
export const pneg = a => a.map(v => -v)

export function parsePoly(s) {
  const v = String(s).split(/[\s,;]+/).filter(Boolean).map(Number)
  return v.length && v.every(Number.isFinite) ? trim(v) : null
}

// topo: series | parallel | fb ؛ sign: -1 فیدبک منفی، +1 مثبت   →  {n, d}
export function combine(topo, G, H, sign = -1) {
  if (topo === 'series') return { n: pmul(G.n, H.n), d: pmul(G.d, H.d) }
  if (topo === 'parallel') return { n: padd(pmul(G.n, H.d), pmul(H.n, G.d)), d: pmul(G.d, H.d) }
  if (topo === 'fb') return { n: pmul(G.n, H.d), d: padd(pmul(G.d, H.d), (sign < 0 ? x => x : pneg)(pmul(G.n, H.n))) }
  return G
}

const cmul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]]
const cdiv = (a, b) => { const d = b[0] * b[0] + b[1] * b[1] || 1e-300; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d] }

// ریشه‌ها با روش دوراند–کرنر
export function roots(p) {
  p = trim(p)
  const n = p.length - 1
  if (n < 1) return []
  const a = p.map(c => c / p[0])
  const f = z => a.reduce((acc, c) => { const m = cmul(acc, z); return [m[0] + c, m[1]] }, [0, 0])
  const r = 1 + Math.max(...a.slice(1).map(Math.abs))
  const z = Array.from({ length: n }, (_, k) => [r * 0.6 * Math.cos((2 * Math.PI * k) / n + 0.4), r * 0.6 * Math.sin((2 * Math.PI * k) / n + 0.4)])
  for (let it = 0; it < 500; it++) {
    let mv = 0
    for (let i = 0; i < n; i++) {
      let d = [1, 0]
      for (let j = 0; j < n; j++) if (j !== i) d = cmul(d, [z[i][0] - z[j][0], z[i][1] - z[j][1]])
      const dz = cdiv(f(z[i]), d)
      z[i] = [z[i][0] - dz[0], z[i][1] - dz[1]]
      mv = Math.max(mv, Math.hypot(dz[0], dz[1]))
    }
    if (mv < 1e-12) break
  }
  return z.map(([re, im]) => [Math.abs(re) < 1e-7 ? 0 : re, Math.abs(im) < 1e-7 ? 0 : im])
}

// پاسخ پله: تحقق کانونی کنترل‌پذیر + رانگ‌کوتای مرتبه ۴
export function stepSim(num, den, ts) {
  num = trim(num); den = trim(den)
  const n = den.length - 1
  if (num.length > den.length) return null // نامناسب (improper)
  if (n < 1) return ts.map(() => num[0] / den[0])
  const a = den.map(c => c / den[0]), b = Array(n + 1).fill(0)
  num.forEach((v, i) => (b[n + 1 - num.length + i] = v / den[0]))
  const D = b[0], c = Array.from({ length: n }, (_, k) => b[k + 1] - D * a[k + 1]) // c[j-1] ضریب w^(n-j)
  const rate = Math.max(...roots(den).map(r => Math.hypot(r[0], r[1])), 1)
  const dx = x => Array.from({ length: n }, (_, i) => (i < n - 1 ? x[i + 1] : 1 - x.reduce((s, xv, k) => s + a[n - k] * xv, 0)))
  const out = [], x = Array(n).fill(0)
  const yOf = () => D + x.reduce((s, xv, k) => s + c[n - 1 - k] * xv, 0)
  let t = 0
  for (const T of ts) {
    const m = Math.min(4000, Math.max(1, Math.ceil(((T - t) * rate) / 0.08)), 4000), h = (T - t) / m
    for (let s = 0; s < m && h > 0; s++) {
      const add = (u, v, k) => u.map((q, i) => q + v[i] * k)
      const k1 = dx(x), k2 = dx(add(x, k1, h / 2)), k3 = dx(add(x, k2, h / 2)), k4 = dx(add(x, k3, h))
      for (let i = 0; i < n; i++) x[i] += (h / 6) * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i])
    }
    t = T; out.push(yOf())
  }
  return out
}

const num4 = v => String(+v.toFixed(4))
export function polyTex(c, v = 's') {
  const n = c.length - 1, parts = []
  c.forEach((k, i) => {
    if (Math.abs(k) < 1e-12) return
    const p = n - i, mag = Math.abs(k), co = mag === 1 && p > 0 ? '' : num4(mag), pw = p === 0 ? '' : p === 1 ? v : `${v}^{${p}}`
    parts.push((parts.length ? (k < 0 ? ' - ' : ' + ') : k < 0 ? '-' : '') + co + pw)
  })
  return parts.join('') || '0'
}

// ضرایب تحقق مستقیم نوع II: a1..an (فیدبک) و b0..bn (پیشرو) پس از تکین‌سازی مخرج
export function realization(num, den) {
  num = trim(num); den = trim(den)
  const n = den.length - 1, b = Array(n + 1).fill(0)
  num.forEach((v, i) => (b[n + 1 - num.length + i] = v / den[0]))
  return { n, a: den.slice(1).map(v => v / den[0]), b }
}

// مکان هندسی ریشه‌ها: ریشه‌های den ± K·num برای K های داده‌شده؛ شاخه‌ها با نزدیک‌ترین همسایه دنبال می‌شوند
export function rootLocus(num, den, Ks, sign = -1) {
  const poly = K => padd(den, num.map(v => (sign < 0 ? K : -K) * v))
  let prev = null
  const br = []
  for (const K of Ks) {
    const r = roots(poly(K))
    if (!r.length || (prev && r.length !== prev.length)) continue
    if (!prev) { r.forEach((p, i) => (br[i] = [p])); prev = r; continue }
    const used = new Set(), next = []
    prev.forEach((p, i) => {
      let bj = -1, bd = Infinity
      r.forEach((q, j) => { if (used.has(j)) return; const d = Math.hypot(q[0] - p[0], q[1] - p[1]); if (d < bd) { bd = d; bj = j } })
      used.add(bj); next[i] = r[bj]; br[i].push(r[bj])
    })
    prev = next
  }
  return br
}
