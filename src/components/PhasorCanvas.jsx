import { useEffect, useRef } from 'react'
import { phasorChain } from '../engine/fourier.js'
import { useLab } from '../app/store.js'
import CanvasTools from './CanvasTools.jsx'
import { measure } from './phasor/layout.js'
import { drawAxes, drawChain, drawTrail } from './phasor/chain.js'
import { drawWave } from './phasor/wave.js'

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
      const colors = { hi: g('--hi'), amber: g('--amber'), grid: g('--grid'), axis: g('--axis') }
      const layout = measure(c, n, per, W, H)
      drawAxes(ctx, colors, layout, W, H)
      const tip = drawChain(ctx, colors, layout, phasorChain(c, n, per, phase))
      drawTrail(ctx, colors, layout, tip, hist, paused.current)
      drawWave(ctx, colors, layout, c, n, per, phase)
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
