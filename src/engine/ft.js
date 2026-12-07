export const FT_SIGS = [
  { id: 'rect', label: 'مستطیل' },
  { id: 'tri', label: 'مثلث' },
  { id: 'gauss', label: 'گاوسی' },
  { id: 'exp', label: 'نمایی e^(-t/W)u(t)' }
]

export function ftSig(id, W, t) {
  if (id === 'rect') return Math.abs(t) <= W / 2 ? 1 : 0
  if (id === 'tri') return Math.max(0, 1 - Math.abs(t) / W)
  if (id === 'gauss') return Math.exp(-(t * t) / (2 * (W / 2) ** 2))
  return t >= 0 ? Math.exp(-t / W) : 0
}

// تبدیل فوریه‌ی عددی X(jω)=∫x(t)e^{-jωt}dt با انتگرال ذوزنقه‌ای روی [-T,T]
export function ftNumeric(x, ws, T = 20, dt = 0.01) {
  const n = Math.round((2 * T) / dt)
  return ws.map(w => {
    let re = 0
    let im = 0
    for (let i = 0; i <= n; i++) {
      const t = -T + i * dt
      const v = x(t) * (i === 0 || i === n ? 0.5 : 1) * dt
      re += v * Math.cos(w * t)
      im -= v * Math.sin(w * t)
    }
    return { re, im, mag: Math.hypot(re, im) }
  })
}

export const aliasFreq = (f, fs) => Math.abs(f - fs * Math.round(f / fs))

// خطوط طیف AM: حامل با دامنه 1 و دو کناره با دامنه μ/2 (فقط فرکانس مثبت)
export const amSpectrum = (fc, fm, mu) => [
  { f: fc - fm, a: mu / 2 },
  { f: fc, a: 1 },
  { f: fc + fm, a: mu / 2 }
]
