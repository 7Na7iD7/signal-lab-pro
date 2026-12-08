import CanvasTools from '../components/CanvasTools.jsx'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useLab } from '../app/store.js'
import { Card, Field, Chips, Toggle, Metric, Icon } from '../components/ui.jsx'
import Plot from '../components/AdvPlot.jsx'
import Helix3D from '../scene3d/Helix3D.jsx'
import { SHAPES, shapePoints, dft, sortTerms, chainAt, reconstruct, rmsError, resample, center } from '../engine/epicycle.js'
import { nfa, fa } from '../engine/format.js'

const K = 100
const M = 512

function EpiCanvas({ points, terms, count, speed, trail, circles, drawing, onDrawn }) {
  const ref = useRef(null)
  const live = useRef({})
  const stroke = useRef([])
  live.current = { points, terms, count, speed, trail, circles, drawing }
  const theme = useLab(s => s.theme)

  useEffect(() => {
    const cv = ref.current
    let raf = 0
    let u = 0
    let last = performance.now()
    const loop = now => {
      raf = requestAnimationFrame(loop)
      const { points: pts, terms: tm, count: cnt, speed: sp, trail: tr, circles: ci, drawing: dr } = live.current
      u = (u + ((now - last) / 1000) * sp * 0.07) % 1
      last = now
      const W = cv.clientWidth
      const H = cv.clientHeight
      if (!W || !H) return
      const dpr = window.devicePixelRatio || 1
      if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) {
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
      const sc = Math.min(W, H) * 0.4
      const cx = W / 2
      const cy = H / 2
      const S = p => [cx + p.x * sc, cy - p.y * sc]

      ctx.strokeStyle = grid
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(0, cy)
      ctx.lineTo(W, cy)
      ctx.moveTo(cx, 0)
      ctx.lineTo(cx, H)
      ctx.stroke()
      for (let k = 1; k <= 4; k++) { ctx.beginPath(); ctx.arc(cx, cy, (sc * k) / 4, 0, 6.2832); ctx.stroke() }

      if (dr) {
        const s = stroke.current
        ctx.strokeStyle = amber
        ctx.lineWidth = 3
        ctx.lineJoin = 'round'
        ctx.beginPath()
        s.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)))
        ctx.stroke()
        return
      }

      ctx.strokeStyle = t3
      ctx.globalAlpha = 0.35
      ctx.lineWidth = 1.4
      ctx.setLineDash([3, 5])
      ctx.beginPath()
      pts.forEach((p, i) => {
        const [x, y] = S(p)
        if (i) ctx.lineTo(x, y)
        else ctx.moveTo(x, y)
      })
      ctx.closePath()
      ctx.stroke()
      ctx.setLineDash([])
      ctx.globalAlpha = 1

      const chain = chainAt(tm, cnt, u)
      if (ci) {
        for (let i = 1; i < chain.length; i++) {
          const a = chain[i - 1]
          const r = chain[i].r * sc
          if (r < 0.8) continue
          const [x, y] = S(a)
          ctx.strokeStyle = `hsl(${215 - (150 * i) / chain.length} 75% 62%)`
          ctx.globalAlpha = Math.min(0.85, 0.25 + r / 100)
          ctx.lineWidth = 1
          ctx.beginPath()
          ctx.arc(x, y, r, 0, 6.2832)
          ctx.stroke()
        }
        ctx.globalAlpha = 1
        ctx.strokeStyle = hi
        ctx.lineWidth = 1.4
        ctx.beginPath()
        chain.forEach((p, i) => {
          const [x, y] = S(p)
          if (i) ctx.lineTo(x, y)
          else ctx.moveTo(x, y)
        })
        ctx.stroke()
      }

      const L = tr ? 1 : 0.05
      const steps = 260
      ctx.shadowColor = amber
      ctx.shadowBlur = 8
      ctx.lineWidth = 2.6
      ctx.lineCap = 'round'
      let prev = null
      for (let i = 0; i <= steps; i++) {
        const uu = u - (L * (steps - i)) / steps
        const p = chainAt(tm, cnt, uu)
        const tip = p[p.length - 1]
        const [x, y] = S(tip)
        if (prev) {
          ctx.strokeStyle = amber
          ctx.globalAlpha = Math.pow(i / steps, 1.6)
          ctx.beginPath()
          ctx.moveTo(prev[0], prev[1])
          ctx.lineTo(x, y)
          ctx.stroke()
        }
        prev = [x, y]
      }
      ctx.globalAlpha = 1
      const tip = S(chain[chain.length - 1])
      ctx.shadowBlur = 16
      ctx.fillStyle = amber
      ctx.beginPath(); ctx.arc(tip[0], tip[1], 5, 0, 6.2832); ctx.fill()
      ctx.shadowBlur = 0
      ctx.strokeStyle = amber; ctx.globalAlpha = 0.4
      ctx.beginPath(); ctx.arc(tip[0], tip[1], 9 + 3 * Math.sin(now / 300), 0, 6.2832); ctx.stroke()
      ctx.globalAlpha = 1
      ctx.fillStyle = t3; ctx.font = '11px ui-monospace,Menlo,Consolas,monospace'
      ctx.fillText(`circles: ${cnt}  ·  u = ${u.toFixed(2)}`, 10, 16)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [theme])

  const pos = e => {
    const r = ref.current.getBoundingClientRect()
    return { x: e.clientX - r.left, y: e.clientY - r.top }
  }

  const down = e => {
    if (!live.current.drawing) return
    ref.current.setPointerCapture(e.pointerId)
    stroke.current = [pos(e)]
  }
  const move = e => {
    if (!live.current.drawing || !stroke.current.length || !(e.buttons & 1)) return
    stroke.current.push(pos(e))
  }
  const up = () => {
    if (!live.current.drawing) return
    const s = stroke.current
    stroke.current = []
    if (s.length < 12) return
    const rs = center(resample(s.map(p => ({ x: p.x, y: -p.y })), M))
    onDrawn(rs)
  }

  const boxRef = useRef(null)

  return (
    <div className="canvas-box" ref={boxRef} style={{ height: 520, cursor: drawing ? 'crosshair' : 'default' }}>
      <canvas ref={ref} onPointerDown={down} onPointerMove={move} onPointerUp={up} />
      <CanvasTools boxRef={boxRef} name="epicycles" />
      {drawing && <span className="tag">با ماوس یا انگشت یک منحنی بکش؛ با رها کردن بسته می‌شود</span>}
    </div>
  )
}

export default function EpicycleLab() {
  const e = useLab(s => s.epi)
  const patch = useLab(s => s.patch)
  const set = o => patch('epi', o)
  const [drawing, setDrawing] = useState(false)

  const points = useMemo(() => e.custom || shapePoints(e.shape, M), [e.custom, e.shape])
  const coefs = useMemo(() => dft(points, K), [points])
  const terms = useMemo(() => sortTerms(coefs), [coefs])
  const count = Math.min(e.count, terms.length)

  const err = useMemo(() => {
    const rec = reconstruct(terms, count, points.length)
    return rmsError(rec, points)
  }, [terms, count, points])

  const energy = useMemo(() => {
    let a = 0
    let b = 0
    terms.forEach((t, i) => {
      const v = t.r * t.r
      b += v
      if (i < count) a += v
    })
    return b ? a / b : 1
  }, [terms, count])

  const spectrum = useMemo(() => {
    const n = Math.min(60, terms.length)
    const x = Array.from({ length: n }, (_, i) => i + 1)
    return [
      { kind: 'stem', x: x.slice(count), y: terms.slice(count, n).map(t => t.r), color: 't3', alpha: 0.4 },
      { kind: 'stem', x: x.slice(0, count), y: terms.slice(0, Math.min(count, n)).map(t => t.r), color: 'hi', label: '|c| دایره‌های فعال' }
    ]
  }, [terms, count])

  const helix = useMemo(() => {
    const N = 400
    const t = Array.from({ length: N }, (_, i) => i / (N - 1))
    const a = reconstruct(terms, count, N)
    const o = resample(points, N)
    return [
      { t, re: a.map(p => p.x), im: a.map(p => p.y), color: 'amber' },
      { t, re: o.map(p => p.x), im: o.map(p => p.y), color: 'hi', ghost: true }
    ]
  }, [terms, count, points])

  useEffect(() => {
    if (e.custom) setDrawing(false)
  }, [e.custom])

  return (
    <div className="lab">
      <aside className="side">
        <Card title="شکل">
          <div className="chips">
            {SHAPES.map(s => (
              <button
                key={s.id}
                className={`chip ${!e.custom && e.shape === s.id ? 'on' : ''}`}
                onClick={() => {
                  setDrawing(false)
                  set({ shape: s.id, custom: null })
                }}
              >
                {s.name}
              </button>
            ))}
          </div>
          <div className="row mt">
            <button className={`btn ${drawing ? 'warn' : 'primary'}`} onClick={() => setDrawing(d => !d)}>
              <Icon name="pen" size={15} />
              {drawing ? 'انصراف از رسم' : 'رسم آزاد'}
            </button>
            {e.custom && (
              <button className="btn" onClick={() => set({ custom: null })}>
                <Icon name="trash" size={15} />
                حذف
              </button>
            )}
          </div>
        </Card>
        <Card title="دایره‌ها">
          <Field label="تعداد دایره (فازور)" value={e.count} min={1} max={201} step={1} onChange={count => set({ count })} fmt={v => fa(v)} />
          <Field label="سرعت" value={e.speed} min={0.25} max={4} step={0.25} onChange={speed => set({ speed })} />
          <Toggle checked={e.circles} onChange={circles => set({ circles })}>
            نمایش دایره‌ها
          </Toggle>
          <Toggle checked={e.trail} onChange={trail => set({ trail })}>
            رد کامل منحنی
          </Toggle>
          <Toggle checked={e.view3d} onChange={view3d => set({ view3d })}>
            نمای سه‌بعدی (زمان به‌عنوان محور سوم)
          </Toggle>
        </Card>
        <Card title="ایده">
          <p className="muted small" style={{ margin: 0 }}>
            مسیر را به‌صورت سیگنال مختلط z(u) = x + jy می‌بینیم. ضرایب سری فوریه‌ی z به‌صورت cₖ = (1/M) Σ z[m] e^(−j۲πkm/M) به‌دست می‌آیند و هر جمله cₖ e^(j۲πku) یک دایره‌ی چرخان است. دایره‌های بزرگ‌تر اول می‌آیند.
          </p>
        </Card>
      </aside>

      <div className="stack">
        <Card title="چرخ‌های فوریه" sub={`${fa(count)} دایره`}>
          <EpiCanvas points={points} terms={terms} count={count} speed={e.speed} trail={e.trail} circles={e.circles} drawing={drawing} onDrawn={pts => set({ custom: pts })} />
          <div className="metrics mt">
            <Metric label="خطای RMS (نسبت به اندازه‌ی شکل)" mono>
              {nfa((err / 2) * 100, 2)}٪
            </Metric>
            <Metric label="انرژی گرفته‌شده" mono>
              {nfa(energy * 100, 2)}٪
            </Metric>
            <Metric label="آخرین دایره" mono>
              k = {fa(terms[count - 1].k)}
            </Metric>
          </div>
        </Card>

        <Card title="بزرگی ضرایب cₖ (مرتب‌شده)" sub="هر چه سریع‌تر افت کند، با دایره‌ی کمتر دقیق‌تر است">
          <Plot series={spectrum} xRange={[0, 61]} height={200} interactive={false} xLabel="رتبه" />
        </Card>

        {e.view3d && (
          <Card title="نمای سه‌بعدی z(u)" tight>
            <Helix3D curves={helix} height={440} labels={['u', 'x', 'y']} hint="منحنی همان مارپیچی است که سایه‌اش روی دیوار و کف، x(u) و y(u) را نشان می‌دهد" />
          </Card>
        )}
      </div>
    </div>
  )
}
