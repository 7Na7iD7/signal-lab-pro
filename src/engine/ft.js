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

export function ltiOut(x, tau, ts) {
  const dt = ts[1] - ts[0],
    xs = ts.map(x),
    h = ts.map((_, k) => Math.exp((-k * dt) / tau) / tau)
  return ts.map((_, i) => {
    let s = 0
    for (let j = 0; j <= i; j++) s += xs[j] * h[i - j]
    return s * dt
  })
}

export const quantize = (x, bits) => {
  const L = 2 ** bits - 1
  return (Math.round(((Math.max(-1, Math.min(1, x)) + 1) / 2) * L) / L) * 2 - 1
}
