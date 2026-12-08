import { useEffect, useRef } from 'react'

// پیش‌نمایش زنده‌ی هر آزمایشگاه؛ فقط وقتی کارت زیر ماوس/فوکوس است متحرک می‌شود
export default function MiniPreview({ id, hot }) {
  const ref = useRef()
  useEffect(() => {
    const c = ref.current, g = c.getContext('2d'), cs = getComputedStyle(c), W = c.width, H = c.height
    const A = cs.getPropertyValue('--hi').trim() || '#6cf', B = cs.getPropertyValue('--amber').trim() || '#fb4', mid = H / 2, amp = H * 0.3
    const line = (f, col, lw = 2) => { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); for (let x = 0; x <= W; x += 3) { const y = f(x / W); x ? g.lineTo(x, y) : g.moveTo(x, y) } g.stroke() }
    const sinc = x => (Math.abs(x) < 1e-6 ? 1 : Math.sin(Math.PI * x) / (Math.PI * x))
    const draw = t => {
      g.clearRect(0, 0, W, H)
      g.strokeStyle = cs.getPropertyValue('--grid').trim() || '#334'; g.lineWidth = 1; g.beginPath(); g.moveTo(0, mid); g.lineTo(W, mid); g.stroke()
      if (id === 'signals') line(u => mid - amp * Math.sin(u * 12 + t * 2) * (u < 0.5 ? 1 : 0.45), A)
      else if (id === 'systems') { line(u => mid - amp * Math.sin(u * 11 + t * 2), B, 1.5); line(u => mid - amp * 0.6 * Math.sin(u * 11 + t * 2 - 1) + 4, A) }
      else if (id === 'conv') { const s = 0.15 + ((t * 0.18) % 0.7); line(u => H * 0.85 - H * 0.55 * (Math.abs(u - 0.5) < 0.14 ? 1 : 0), B, 1.5); line(u => H * 0.85 - H * 0.55 * Math.max(0, 1 - Math.abs(u - s) / 0.16), A) }
      else if (id === 'fourier') line(u => mid - amp * 1.25 * [1, 3, 5, 7, 9].reduce((a, k) => a + Math.sin(k * (u * 12 + t)) / k, 0), A)
      else if (id === 'epi') { g.strokeStyle = A; g.lineWidth = 2; g.beginPath(); for (let i = 0; i <= 240; i++) { const a = (i / 240) * 6.283, x = W / 2 + W * 0.33 * Math.sin(3 * a + t), y = mid + amp * 1.1 * Math.sin(2 * a); i ? g.lineTo(x, y) : g.moveTo(x, y) } g.stroke() }
      else if (id === 'ft') { const w = 7 + 4 * Math.sin(t); line(u => mid + amp * 0.7 - amp * 1.9 * sinc((u - 0.5) * w), A) }
      else if (id === 'pz') { const a = 2.2 + 1.4 * Math.sin(t * 0.7); line(u => mid - amp * 1.2 * Math.exp(-a * u) * Math.cos(u * 26), A) }
      else if (id === 'blk') { const k = (Math.sin(t * 2) + 1) / 2; g.strokeStyle = A; g.lineWidth = 2; [[30, 'G'], [200, 'H']].forEach(([x, l]) => { g.strokeRect(x, mid - 22, 80, 44); g.fillStyle = B; g.font = '600 15px monospace'; g.fillText(l, x + 34, mid + 5) }); g.beginPath(); g.moveTo(4, mid); g.lineTo(30, mid); g.moveTo(110, mid); g.lineTo(200, mid); g.moveTo(280, mid); g.lineTo(W - 8, mid); g.moveTo(320, mid); g.lineTo(320, mid + 52 + k * 8); g.lineTo(110, mid + 52 + k * 8); g.stroke() }
      else { g.fillStyle = A; g.font = '600 15px monospace'; g.fillText('>>> X = np.fft.fft(x)', 14, mid - 8); g.fillStyle = B; g.fillText('>>> lab.plot(X)', 14, mid + 16) }
    }
    let raf = 0
    const loop = ts => { draw(ts / 1000); raf = requestAnimationFrame(loop) }
    if (hot) raf = requestAnimationFrame(loop)
    else draw(1.2)
    return () => cancelAnimationFrame(raf)
  }, [id, hot])
  return <canvas ref={ref} width={420} height={170} className="mini" aria-hidden="true" />
}
