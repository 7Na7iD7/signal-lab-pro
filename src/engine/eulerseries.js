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
