const cm = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]]
const cs = (a, b) => [a[0] - b[0], a[1] - b[1]]
const cd = (a, b) => {
  const d = b[0] * b[0] + b[1] * b[1] || 1e-12
  return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]
}

// فهرست نقاط نیمه‌ی بالایی را با مزدوجشان کامل می‌کند
export function expand(list) {
  const out = []
  for (const p of list) {
    out.push([p.re, p.im])
    if (Math.abs(p.im) > 1e-9) out.push([p.re, -p.im])
  }
  return out
}

export function Hs(poles, zeros, k, s) {
  let n = [1, 0]
  let d = [1, 0]
  for (const z of zeros) n = cm(n, cs(s, z))
  for (const p of poles) d = cm(d, cs(s, p))
  const r = cd(n, d)
  return [r[0] * k, r[1] * k]
}

// گین به‌گونه‌ای که H(0)=1 شود (اگر قطبی در مبدأ نباشد)
export function dcGain(poles, zeros) {
  const h = Hs(poles, zeros, 1, [0, 0])
  const m = Math.hypot(h[0], h[1])
  return m > 1e-9 && m < 1e9 ? 1 / h[0] || 1 : 1
}

export function freqResponse(poles, zeros, k, ws) {
  return ws.map(w => {
    const h = Hs(poles, zeros, k, [0, w])
    return { mag: Math.hypot(h[0], h[1]), phase: Math.atan2(h[1], h[0]) }
  })
}

export const isStable = poles => poles.every(p => p[0] < 0)

// پاسخ پله با بسط کسرهای جزئی (قطب‌های ساده): y = H(0) + Σ r_i e^{p_i t}
export function stepResponse(poles, zeros, k, ts) {
  const nz = [...poles].map(p => (Math.hypot(p[0], p[1]) < 1e-3 ? [1e-3, p[1]] : p))
  const h0 = Hs(nz, zeros, k, [0, 0])
  const res = nz.map((p, i) => {
    let num = [k, 0]
    for (const z of zeros) num = cm(num, cs(p, z))
    let den = p
    nz.forEach((q, j) => {
      if (j !== i) {
        const d = cs(p, q)
        den = cm(den, Math.hypot(d[0], d[1]) < 1e-6 ? [1e-6, 0] : d)
      }
    })
    return cd(num, den)
  })
  return ts.map(t => {
    let y = h0[0]
    nz.forEach((p, i) => {
      const e = Math.exp(p[0] * t)
      y += e * (res[i][0] * Math.cos(p[1] * t) - res[i][1] * Math.sin(p[1] * t))
    })
    return y
  })
}
