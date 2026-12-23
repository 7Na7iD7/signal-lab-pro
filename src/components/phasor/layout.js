import { phasorChain, synthesize } from '../../engine/fourier.js'

// Picks a scale so the longest phasor chain fits, and places the waveform to its right.
export function measure(c, n, per, W, H) {
  const samples = []
  for (let i = 0; i < 64; i++) samples.push((i * per) / 64)
  const xs = synthesize(c, n, per, samples)
  let R = 0.2
  for (const v of xs) R = Math.max(R, Math.abs(v))
  const chainMax = (() => {
    let m = 0.2
    for (let i = 0; i < 24; i++) {
      const pts = phasorChain(c, n, per, (i * per) / 24)
      for (const p of pts) m = Math.max(m, Math.hypot(p.x, p.y))
    }
    return m
  })()
  const sc = Math.min((H * 0.42) / chainMax, (W * 0.2) / chainMax)
  const cx = Math.min(W * 0.24, 190)
  const cy = H / 2
  const waveX = cx + chainMax * sc + 36
  const waveW = W - waveX - 16
  return { chainMax, sc, cx, cy, waveX, waveW }
}
