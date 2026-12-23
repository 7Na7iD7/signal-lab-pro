export const SERIES = [
  { id: 'square', name: 'مربعی', formula: '(4/π) Σ sin(kω₀t)/k ، k فرد', amp: k => (k % 2 ? 4 / (Math.PI * k) : 0) },
  {
    id: 'saw',
    name: 'دندانه‌اره‌ای',
    formula: '(2/π) Σ (−1)ᵏ⁺¹ sin(kω₀t)/k',
    amp: k => (k % 2 ? 2 : -2) / (Math.PI * k)
  },
  {
    id: 'triangle',
    name: 'مثلثی',
    formula: '(8/π²) Σ cos(kω₀t)/k² ، k فرد',
    phase: Math.PI / 2,
    amp: k => (k % 2 ? 8 / (Math.PI * k) ** 2 : 0)
  }
]

export function harmonics(series, count) {
  const out = []
  for (let k = 1; out.length < count; k++) {
    const a = series.amp(k)
    if (a) out.push({ k, a, p: series.phase || 0 })
  }
  return out
}

export const term = (h, t) => h.a * Math.sin(2 * Math.PI * h.k * t + h.p)

export const partial = (hs, t) => hs.reduce((s, h) => s + term(h, t), 0)

export const aliasOf = (f, fs) => Math.abs(f - fs * Math.round(f / fs))
