import CanvasTools from './CanvasTools.jsx'
import { useEffect, useRef } from 'react'
import { phasorChain, synthesize } from '../engine/fourier.js'
import { useLab } from '../app/store.js'

export default function PhasorCanvas({ coefs, N, T, height = 320, speed = 1 }) {
  const ref = useRef(null)
  const theme = useLab(s => s.theme)
  const live = useRef({})
  const paused = useRef(false)
  live.current = { coefs, N, T, speed }

  useEffect(() => {
    const cv = ref.current
    let raf = 0
    let t0 = performance.now()
    let phase = 0
    const hist = []
    const loop = now => {
      raf = requestAnimationFrame(loop)
      const { coefs: c, N: n, T: per, speed: sp } = live.current
      if (!paused.current) phase += ((now - t0) / 1000) * sp * 0.16 * per
      t0 = now
      const W = cv.clientWidth
      const H = cv.clientHeight
      if (!W || !H) return
      const dpr = window.devicePixelRatio || 1
      if (cv.width !== Math.round(W * dpr)) {
        cv.width = Math.round(W * dpr)
        cv.height = Math.round(H * dpr)
      }
      const ctx = cv.getContext('2d')
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.direction = 'ltr'
      ctx.clearRect(0, 0, W, H)
      const cs = getComputedStyle(cv)
      const g = k => cs.getPropertyValue(k).trim()
      const hi = g('--hi')
      const amber = g('--amber')
      const t3 = g('--t3')
      const grid = g('--grid')
      const axis = g('--axis')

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

      ctx.strokeStyle = grid
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(waveX, cy)
      ctx.lineTo(W - 10, cy)
      ctx.moveTo(cx, 10)
      ctx.lineTo(cx, H - 10)
      ctx.moveTo(cx - chainMax * sc - 10, cy)
      ctx.lineTo(cx + chainMax * sc + 10, cy)
      ctx.stroke()

      ctx.strokeStyle = grid
      for (let k = 1; k <= 3; k++) { ctx.beginPath(); ctx.arc(cx, cy, (chainMax * sc * k) / 3, 0, 6.2832); ctx.stroke() }
      const pts = phasorChain(c, n, per, phase)
      const P = p => ({ X: cx + p.y * sc, Y: cy - p.x * sc })

      ctx.lineWidth = 1
      for (let i = 1; i < pts.length; i++) {
        const a = P(pts[i - 1])
        const r = pts[i].r * sc
        if (r < 0.6) continue
        ctx.strokeStyle = `hsl(${215 - (150 * i) / pts.length} 75% 62%)`
        ctx.globalAlpha = 0.55
        ctx.beginPath()
        ctx.arc(a.X, a.Y, r, 0, 6.2832)
        ctx.stroke()
      }
      ctx.globalAlpha = 1
      ctx.strokeStyle = hi
      ctx.shadowColor = hi
      ctx.shadowBlur = 8
      ctx.lineWidth = 1.8
      ctx.beginPath()
      pts.forEach((p, i) => {
        const q = P(p)
        if (i) ctx.lineTo(q.X, q.Y)
        else ctx.moveTo(q.X, q.Y)
      })
      ctx.stroke()
      ctx.shadowBlur = 0
      const tip = P(pts[pts.length - 1])
      if (!paused.current) hist.push([tip.X, tip.Y])
      if (hist.length > 70) hist.shift()
      ctx.lineWidth = 2
      ctx.lineCap = 'round'
      for (let i = 1; i < hist.length; i++) {
        ctx.strokeStyle = amber
        ctx.globalAlpha = (i / hist.length) ** 2 * 0.7
        ctx.beginPath(); ctx.moveTo(...hist[i - 1]); ctx.lineTo(...hist[i]); ctx.stroke()
      }
      ctx.globalAlpha = 1
      ctx.shadowColor = amber; ctx.shadowBlur = 14; ctx.fillStyle = amber
      ctx.beginPath(); ctx.arc(tip.X, tip.Y, 5, 0, 6.2832); ctx.fill()
      ctx.shadowBlur = 0

      ctx.strokeStyle = amber
      ctx.setLineDash([4, 4])
      ctx.beginPath()
      ctx.moveTo(tip.X, tip.Y)
      ctx.lineTo(waveX, tip.Y)
      ctx.stroke()
      ctx.setLineDash([])

      const span = Math.min(2 * per, per * 2)
      const trace = []
      const M = 220
      for (let i = 0; i <= M; i++) trace.push(phase - (span * i) / M)
      const ys = synthesize(c, n, per, trace)
      const wave = new Path2D()
      ys.forEach((y, i) => { const X = waveX + (i / M) * waveW, Y = cy - y * sc; if (i) wave.lineTo(X, Y); else wave.moveTo(X, Y) })
      const area = new Path2D(wave)
      area.lineTo(waveX + waveW, cy); area.lineTo(waveX, cy); area.closePath()
      ctx.globalAlpha = 0.14; ctx.fillStyle = amber; ctx.fill(area); ctx.globalAlpha = 1
      ctx.strokeStyle = amber; ctx.lineWidth = 2.2; ctx.shadowColor = amber; ctx.shadowBlur = 8; ctx.stroke(wave); ctx.shadowBlur = 0
      ctx.fillStyle = amber; ctx.beginPath(); ctx.arc(waveX, cy - ys[0] * sc, 4, 0, 6.2832); ctx.fill()
      ctx.fillStyle = axis
      ctx.font = '11px ui-monospace,Menlo,Consolas,monospace'
      ctx.fillText('Re = x_N(t)', waveX + 6, 16)
      ctx.fillText('Im', cx + 6, 16)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [theme])

  const boxRef = useRef(null)

  return (
    <div className="canvas-box" ref={boxRef} style={{ height }}>
      <canvas ref={ref} style={{ cursor: 'pointer' }} onClick={() => (paused.current = !paused.current)} />
      <CanvasTools boxRef={boxRef} name="phasors" />
      <span className="tag">زنجیره‌ی فازورها (a_k e^(jkω₀t)) ؛ مختصات عمودی نوک = مقدار سیگنال · کلیک: توقف/ادامه</span>
    </div>
  )
}
