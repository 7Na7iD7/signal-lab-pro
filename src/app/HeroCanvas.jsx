import { useEffect, useRef } from 'react'

export default function HeroCanvas() {
  const ref = useRef(null)

  useEffect(() => {
    const cv = ref.current
    const ctx = cv.getContext('2d')
    const still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const wave = []
    let t = 1.2
    let raf = 0
    let visible = true
    let pal = null
    let last = performance.now()
    let frames = 0

    const readPal = () => {
      const cs = getComputedStyle(cv)
      const g = n => cs.getPropertyValue(n).trim()
      pal = { hi: g('--hi'), amber: g('--amber'), rose: g('--rose'), t3: g('--t3'), axis: g('--axis'), grid: g('--grid') }
    }

    const draw = () => {
      const dpr = window.devicePixelRatio || 1
      const W = cv.clientWidth
      const H = cv.clientHeight
      if (!W || !H) return
      if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) {
        cv.width = Math.round(W * dpr)
        cv.height = Math.round(H * dpr)
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, W, H)
      const R = Math.min(W * 0.17, H * 0.27)
      const cx = W * 0.24
      const cy = H / 2
      const waveX = cx + R * 1.9

      ctx.strokeStyle = pal.grid
      ctx.lineWidth = 1
      ctx.beginPath()
      for (let i = 1; i < 6; i++) {
        const y = (H / 6) * i
        ctx.moveTo(0, y)
        ctx.lineTo(W, y)
      }
      ctx.stroke()
      ctx.strokeStyle = pal.axis
      ctx.beginPath()
      ctx.moveTo(waveX, cy)
      ctx.lineTo(W, cy)
      ctx.stroke()

      let x = cx
      let y = cy
      for (let k = 1; k <= 11; k += 2) {
        const r = (R * 4) / (Math.PI * k)
        const a = k * t
        const nx = x + r * Math.cos(a)
        const ny = y - r * Math.sin(a)
        ctx.strokeStyle = pal.hi
        ctx.globalAlpha = 0.28
        ctx.lineWidth = 1
        ctx.beginPath()
        ctx.arc(x, y, r, 0, 6.2832)
        ctx.stroke()
        ctx.globalAlpha = 0.9
        ctx.beginPath()
        ctx.moveTo(x, y)
        ctx.lineTo(nx, ny)
        ctx.stroke()
        x = nx
        y = ny
      }
      ctx.globalAlpha = 1

      ctx.strokeStyle = pal.amber
      ctx.setLineDash([4, 4])
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(x, y)
      ctx.lineTo(waveX, y)
      ctx.stroke()
      ctx.setLineDash([])

      ctx.fillStyle = pal.amber
      ctx.beginPath()
      ctx.arc(x, y, 4.5, 0, 6.2832)
      ctx.fill()

      const step = 2.2
      ctx.strokeStyle = pal.rose
      ctx.lineWidth = 2.2
      ctx.lineJoin = 'round'
      ctx.beginPath()
      wave.forEach((v, i) => {
        const px = waveX + i * step
        if (i === 0) ctx.moveTo(px, v)
        else ctx.lineTo(px, v)
      })
      ctx.stroke()
      wave.unshift(y)
      const max = Math.max(2, Math.floor((W - waveX) / step))
      if (wave.length > max) wave.length = max
    }

    const loop = now => {
      raf = requestAnimationFrame(loop)
      if (!visible) return
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      t += dt * 1.1
      frames++
      if (frames % 90 === 1) readPal()
      draw()
    }

    readPal()
    if (still) {
      for (let i = 0; i < 400; i++) {
        t += 0.03
        draw()
      }
    } else raf = requestAnimationFrame(loop)

    const io = new IntersectionObserver(es => {
      visible = es[0].isIntersecting
    })
    io.observe(cv)
    const mo = new MutationObserver(readPal)
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
      mo.disconnect()
    }
  }, [])

  return <canvas ref={ref} className="hero-cv" aria-label="انیمیشن چرخ‌های فوریه که موج مربعی می‌سازند" role="img" />
}
