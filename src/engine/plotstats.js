// آمار یک منحنی روی بازه‌ی دیده‌شده: کمینه، بیشینه، میانگین، RMS، مساحت ∫y و انرژی ∫y²
// منحنی گسسته (stem/dots/impulse) جمع نمونه‌ها، منحنی پیوسته انتگرال ذوزنقه‌ای است
export const isDiscrete = kind => kind === 'stem' || kind === 'dots' || kind === 'impulse'

export function layerStats(L, lo, hi) {
  const xs = [], ys = []
  L.x.forEach((x, i) => { if (x >= lo && x <= hi && Number.isFinite(L.y[i])) { xs.push(x); ys.push(L.y[i]) } })
  const n = ys.length
  if (!n) return null
  let min = Infinity, max = -Infinity
  for (const y of ys) { if (y < min) min = y; if (y > max) max = y }
  let area = 0, energy = 0, mean, rms
  if (isDiscrete(L.kind)) {
    for (const y of ys) { area += y; energy += y * y }
    mean = area / n; rms = Math.sqrt(energy / n)
  } else {
    for (let i = 0; i < n - 1; i++) {
      const dx = xs[i + 1] - xs[i]
      area += (dx * (ys[i] + ys[i + 1])) / 2
      energy += (dx * (ys[i] ** 2 + ys[i + 1] ** 2)) / 2
    }
    const span = xs[n - 1] - xs[0]
    mean = span > 0 ? area / span : ys[0]; rms = span > 0 ? Math.sqrt(energy / span) : Math.abs(ys[0])
  }
  return { n, min, max, mean, rms, area, energy }
}
