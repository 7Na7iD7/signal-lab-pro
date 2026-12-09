// ضرایب سری فوریه‌ی مختلط از جمع کسینوس‌ها با فرمول اویلر (ω₀ = 2π ، T = 1)
export function parseTerms(s) {
  return String(s).split(';').map(r => r.trim()).filter(Boolean).map(r => {
    const v = r.split(/[\s,]+/).map(Number)
    return v.length >= 2 && v.every(Number.isFinite) ? { A: v[0], k: Math.round(v[1]), deg: v[2] || 0, phi: ((v[2] || 0) * Math.PI) / 180 } : null
  }).filter(Boolean)
}

// A cos(kω₀t+φ) = (A/2)e^{jφ}e^{jkω₀t} + (A/2)e^{-jφ}e^{-jkω₀t}
export function coefficients(dc, terms) {
  const m = new Map(), add = (k, re, im) => { const c = m.get(k) || { re: 0, im: 0 }; c.re += re; c.im += im; m.set(k, c) }
  add(0, dc, 0)
  for (const t of terms) {
    if (t.k === 0) { add(0, t.A * Math.cos(t.phi), 0); continue }
    add(t.k, (t.A / 2) * Math.cos(t.phi), (t.A / 2) * Math.sin(t.phi))
    add(-t.k, (t.A / 2) * Math.cos(t.phi), -(t.A / 2) * Math.sin(t.phi))
  }
  return m
}

export const xOf = (dc, terms) => t => dc + terms.reduce((s, q) => s + q.A * Math.cos(2 * Math.PI * q.k * t + q.phi), 0)

// بررسی عددی: a_k = (1/T)∫ x(t) e^{-jkω₀t} dt
export function numericCoef(x, k, N = 4000) {
  let re = 0, im = 0
  for (let i = 0; i < N; i++) { const t = (i + 0.5) / N, v = x(t); re += v * Math.cos(2 * Math.PI * k * t); im -= v * Math.sin(2 * Math.PI * k * t) }
  return { re: re / N, im: im / N }
}

export function fmtC(re, im) {
  const f = v => String(+v.toFixed(4)), r = Math.abs(re) < 1e-9 ? 0 : re, i = Math.abs(im) < 1e-9 ? 0 : im
  if (!i) return f(r)
  if (!r) return `${f(i)}j`
  return `${f(r)}${i < 0 ? '-' : '+'}${f(Math.abs(i))}j`
}

// قطار پالس x=1 روی [0, d) با T=1:  a_k = (1 − e^{−j2πkd}) / (j2πk) ،  a_0 = d
export const pulseCoef = (k, d) => {
  if (k === 0) return { re: d, im: 0 }
  const th = 2 * Math.PI * k * d
  return { re: Math.sin(th) / (2 * Math.PI * k), im: -(1 - Math.cos(th)) / (2 * Math.PI * k) }
}
// دندانه‌ای x=t روی [0,1):  a_k = j/(2πk) ،  a_0 = 1/2
export const sawCoef = k => (k === 0 ? { re: 0.5, im: 0 } : { re: 0, im: 1 / (2 * Math.PI * k) })

export function eulerSetup(src, dc, terms, duty = 0.25) {
  if (src === 'pulse' || src === 'saw') {
    const K = 8, co = new Map()
    for (let k = -K; k <= K; k++) co.set(k, src === 'pulse' ? pulseCoef(k, duty) : sawCoef(k))
    const xv = src === 'pulse' ? t => (t - Math.floor(t) < duty ? 1 : 0) : t => t - Math.floor(t)
    return { T: [], co, ks: [...co.keys()], K, xv }
  }
  const T = parseTerms(terms), d0 = +dc || 0, co = coefficients(d0, T), ks = [...co.keys()].sort((a, b) => a - b)
  return { T, co, ks, K: Math.max(3, ...ks.map(Math.abs)), xv: xOf(d0, T) }
}

// هر جمله‌ی a_k e^{jkω₀t} یک مارپیچ سه‌بعدی (Re, Im, t) است؛ مجموع همه‌ی مارپیچ‌ها در صفحه‌ی Im = 0 می‌افتد
export function helices(co, ts) {
  return [...co.entries()].filter(([, c]) => Math.hypot(c.re, c.im) > 1e-6).map(([k, c]) => ({
    k,
    re: ts.map(t => c.re * Math.cos(2 * Math.PI * k * t) - c.im * Math.sin(2 * Math.PI * k * t)),
    im: ts.map(t => c.re * Math.sin(2 * Math.PI * k * t) + c.im * Math.cos(2 * Math.PI * k * t))
  }))
}
