import { useEffect, useRef, useState } from 'react'
import { useLab } from '../app/store.js'

const FONT = '11px ui-monospace,Menlo,Consolas,monospace'

function niceTicks(a, b, target) {
  const span = b - a
  if (!(span > 0)) return { ticks: [a], step: 1 }
  const raw = span / target
  const p = Math.pow(10, Math.floor(Math.log10(raw)))
  const f = raw / p
  const step = (f < 1.5 ? 1 : f < 3.5 ? 2 : f < 7.5 ? 5 : 10) * p
  const ticks = []
  for (let v = Math.ceil(a / step - 1e-9) * step; v <= b + step * 1e-9; v += step) ticks.push(+v.toFixed(10))
  return { ticks, step }
}

const fmt = v => {
  const a = Math.abs(v)
  if (a === 0) return '0'
  if (a >= 1e4 || a < 1e-3) return v.toExponential(1)
  return String(+v.toFixed(3))
}

function palette(el) {
  const cs = getComputedStyle(el)
  const g = n => cs.getPropertyValue(n).trim()
  return {
    hi: g('--hi'),
    amber: g('--amber'),
    rose: g('--rose'),
    green: g('--green'),
    violet: g('--violet'),
    txt: g('--txt'),
    t2: g('--t2'),
    t3: g('--t3'),
    grid: g('--grid'),
    axis: g('--axis'),
    bg: g('--s1')
  }
}

const col = (p, c) => p[c] || c || p.hi

function interp(s, x) {
  const xs = s.x
  const n = xs.length
  if (!n) return null
  if (s.kind === 'stem' || s.kind === 'dots' || s.kind === 'impulse') {
    let best = -1
    let bd = Infinity
    for (let i = 0; i < n; i++) {
      const d = Math.abs(xs[i] - x)
      if (d < bd) {
        bd = d
        best = i
      }
    }
    return bd < 0.5 ? { x: xs[best], y: s.y[best] } : null
  }
  if (x < xs[0] || x > xs[n - 1]) return null
  let lo = 0
  let hi = n - 1
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1
    if (xs[mid] <= x) lo = mid
    else hi = mid
  }
  const t = xs[hi] === xs[lo] ? 0 : (x - xs[lo]) / (xs[hi] - xs[lo])
  return { x, y: s.y[lo] + (s.y[hi] - s.y[lo]) * t }
}

function autoY(series, x0, x1, fixed) {
  if (fixed) return fixed
  let lo = 0
  let hi = 0
  let any = false
  for (const s of series) {
    for (let i = 0; i < s.x.length; i++) {
      const x = s.x[i]
      if (x < x0 || x > x1) continue
      const y = s.y[i]
      if (!Number.isFinite(y)) continue
      any = true
      lo = Math.min(lo, y)
      hi = Math.max(hi, y)
    }
  }
  if (!any) return [-1, 1]
  const span = hi - lo
  if (span < 1e-9) return [lo - 1, hi + 1]
  const pad = span * 0.14
  return [lo - (lo < 0 ? pad : 0) - (lo === 0 ? pad * 0.4 : 0), hi + (hi > 0 ? pad : 0) + (hi === 0 ? pad * 0.4 : 0)]
}

function draw(cv, props, view, hover, pal) {
  const dpr = window.devicePixelRatio || 1
  const W = cv.clientWidth
  const H = cv.clientHeight
  if (!W || !H) return
  if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) {
    cv.width = Math.round(W * dpr)
    cv.height = Math.round(H * dpr)
  }
  const ctx = cv.getContext('2d')
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  ctx.direction = 'ltr'
  ctx.clearRect(0, 0, W, H)
  const { series = [], yRange, vlines = [], shade = [], xLabel, yLabel } = props
  const m = { l: 46, r: 14, t: 14, b: 26 }
  const pw = W - m.l - m.r
  const ph = H - m.t - m.b
  const [x0, x1] = view
  const [y0, y1] = autoY(series, x0, x1, yRange)
  const sx = x => m.l + ((x - x0) / (x1 - x0)) * pw
  const sy = y => m.t + (1 - (y - y0) / (y1 - y0)) * ph

  ctx.font = FONT
  ctx.textBaseline = 'middle'
  const tx = niceTicks(x0, x1, Math.max(4, Math.floor(pw / 80)))
  const ty = niceTicks(y0, y1, Math.max(3, Math.floor(ph / 44)))

  ctx.lineWidth = 1
  ctx.strokeStyle = pal.grid
  ctx.beginPath()
  for (const v of tx.ticks) {
    const X = Math.round(sx(v)) + 0.5
    ctx.moveTo(X, m.t)
    ctx.lineTo(X, m.t + ph)
  }
  for (const v of ty.ticks) {
    const Y = Math.round(sy(v)) + 0.5
    ctx.moveTo(m.l, Y)
    ctx.lineTo(m.l + pw, Y)
  }
  ctx.stroke()

  ctx.save()
  ctx.beginPath()
  ctx.rect(m.l, m.t, pw, ph)
  ctx.clip()

  for (const s of shade) {
    ctx.fillStyle = col(pal, s.color)
    ctx.globalAlpha = s.alpha ?? 0.12
    ctx.fillRect(sx(s.x0), m.t, sx(s.x1) - sx(s.x0), ph)
    ctx.globalAlpha = 1
  }

  ctx.strokeStyle = pal.axis
  ctx.lineWidth = 1.2
  ctx.beginPath()
  if (y0 < 0 && y1 > 0) {
    ctx.moveTo(m.l, sy(0))
    ctx.lineTo(m.l + pw, sy(0))
  }
  if (x0 < 0 && x1 > 0) {
    ctx.moveTo(sx(0), m.t)
    ctx.lineTo(sx(0), m.t + ph)
  }
  ctx.stroke()

  for (const v of vlines) {
    ctx.strokeStyle = col(pal, v.color || 'amber')
    ctx.lineWidth = v.width || 1.4
    ctx.setLineDash(v.dash || [5, 4])
    ctx.beginPath()
    ctx.moveTo(sx(v.x), m.t)
    ctx.lineTo(sx(v.x), m.t + ph)
    ctx.stroke()
    ctx.setLineDash([])
  }

  for (const s of series) {
    const c = col(pal, s.color)
    ctx.strokeStyle = c
    ctx.fillStyle = c
    ctx.lineWidth = s.width || 2
    ctx.globalAlpha = s.alpha ?? 1
    ctx.setLineDash(s.dash || [])
    const n = s.x.length
    if (s.kind === 'line' || !s.kind) {
      ctx.lineJoin = 'round'
      ctx.beginPath()
      let pen = false
      for (let i = 0; i < n; i++) {
        const y = s.y[i]
        if (!Number.isFinite(y)) {
          pen = false
          continue
        }
        const X = sx(s.x[i])
        const Y = sy(Math.max(-1e7, Math.min(1e7, y)))
        if (pen) ctx.lineTo(X, Y)
        else ctx.moveTo(X, Y)
        pen = true
      }
      ctx.stroke()
    } else if (s.kind === 'area') {
      ctx.globalAlpha = s.alpha ?? 0.28
      ctx.beginPath()
      ctx.moveTo(sx(s.x[0]), sy(0))
      for (let i = 0; i < n; i++) ctx.lineTo(sx(s.x[i]), sy(Number.isFinite(s.y[i]) ? s.y[i] : 0))
      ctx.lineTo(sx(s.x[n - 1]), sy(0))
      ctx.closePath()
      ctx.fill()
    } else if (s.kind === 'stem') {
      const r = s.r ?? 3.2
      ctx.beginPath()
      for (let i = 0; i < n; i++) {
        if (!Number.isFinite(s.y[i])) continue
        const X = sx(s.x[i])
        ctx.moveTo(X, sy(0))
        ctx.lineTo(X, sy(s.y[i]))
      }
      ctx.stroke()
      for (let i = 0; i < n; i++) {
        if (!Number.isFinite(s.y[i])) continue
        ctx.beginPath()
        ctx.arc(sx(s.x[i]), sy(s.y[i]), r, 0, 6.2832)
        if (s.hollow) {
          ctx.fillStyle = pal.bg
          ctx.fill()
          ctx.stroke()
        } else {
          ctx.fillStyle = c
          ctx.fill()
        }
      }
    } else if (s.kind === 'dots') {
      for (let i = 0; i < n; i++) {
        if (!Number.isFinite(s.y[i])) continue
        ctx.beginPath()
        ctx.arc(sx(s.x[i]), sy(s.y[i]), s.r ?? 3, 0, 6.2832)
        ctx.fill()
      }
    } else if (s.kind === 'impulse') {
      ctx.lineWidth = s.width || 2.4
      for (let i = 0; i < n; i++) {
        const X = sx(s.x[i])
        const Y = sy(s.y[i])
        const dir = s.y[i] >= 0 ? 1 : -1
        ctx.beginPath()
        ctx.moveTo(X, sy(0))
        ctx.lineTo(X, Y)
        ctx.stroke()
        ctx.beginPath()
        ctx.moveTo(X, Y)
        ctx.lineTo(X - 5, Y + dir * 9)
        ctx.lineTo(X + 5, Y + dir * 9)
        ctx.closePath()
        ctx.fill()
        ctx.font = FONT
        ctx.textAlign = 'center'
        ctx.fillText(fmt(s.y[i]), X, Y - dir * 11)
      }
      ctx.textAlign = 'left'
    }
    ctx.setLineDash([])
    ctx.globalAlpha = 1
  }
  ctx.restore()

  ctx.fillStyle = pal.t3
  ctx.textAlign = 'center'
  for (const v of tx.ticks) {
    const X = sx(v)
    if (X < m.l - 2 || X > m.l + pw + 2) continue
    ctx.fillText(fmt(v), X, H - 10)
  }
  ctx.textAlign = 'right'
  for (const v of ty.ticks) {
    const Y = sy(v)
    if (Y < m.t - 2 || Y > m.t + ph + 2) continue
    ctx.fillText(fmt(v), m.l - 6, Y)
  }
  ctx.textAlign = 'left'
  if (xLabel) {
    ctx.fillStyle = pal.t2
    ctx.textAlign = 'right'
    ctx.fillText(xLabel, m.l + pw - 2, m.t + ph - 9)
  }
  if (yLabel) {
    ctx.fillStyle = pal.t2
    ctx.textAlign = 'left'
    ctx.fillText(yLabel, m.l + 6, m.t + 8)
  }
  ctx.strokeStyle = pal.axis
  ctx.lineWidth = 1
  ctx.strokeRect(m.l + 0.5, m.t + 0.5, pw, ph)

  if (hover !== null && hover >= x0 && hover <= x1) {
    const X = sx(hover)
    ctx.strokeStyle = pal.t3
    ctx.setLineDash([3, 3])
    ctx.beginPath()
    ctx.moveTo(X, m.t)
    ctx.lineTo(X, m.t + ph)
    ctx.stroke()
    ctx.setLineDash([])
    const lines = []
    for (const s of series) {
      if (!s.label || s.kind === 'area') continue
      const v = interp(s, hover)
      if (v) lines.push({ c: col(pal, s.color), t: `${s.label.split(/[ (]/)[0]} = ${fmt(v.y)}` })
    }
    const head = `x = ${fmt(hover)}`
    ctx.font = FONT
    const widths = [head, ...lines.map(l => l.t)].map(t => ctx.measureText(t).width)
    const bw = Math.max(...widths) + 18
    const bh = 18 * (lines.length + 1) + 6
    let bx = X + 10
    if (bx + bw > m.l + pw) bx = X - bw - 10
    const by = m.t + 6
    ctx.fillStyle = pal.bg
    ctx.globalAlpha = 0.92
    ctx.fillRect(bx, by, bw, bh)
    ctx.globalAlpha = 1
    ctx.strokeStyle = pal.grid
    ctx.strokeRect(bx + 0.5, by + 0.5, bw, bh)
    ctx.fillStyle = pal.t2
    ctx.textAlign = 'left'
    ctx.fillText(head, bx + 9, by + 12)
    lines.forEach((l, i) => {
      ctx.fillStyle = l.c
      ctx.fillText(l.t, bx + 9, by + 12 + 18 * (i + 1))
    })
  }
}

export default function Plot({ series, xRange, yRange, height = 240, vlines, shade, xLabel, yLabel, interactive = true, legend = true }) {
  const ref = useRef(null)
  const box = useRef(null)
  const theme = useLab(s => s.theme)
  const key = xRange ? `${xRange[0]}|${xRange[1]}` : 'auto'
  const [view, setView] = useState(() => xRange || [-1, 1])
  const hover = useRef(null)
  const latest = useRef({})
  const drag = useRef(null)
  const [size, setSize] = useState(0)

  useEffect(() => {
    if (xRange) setView(xRange)
  }, [key])

  useEffect(() => {
    if (xRange) return
    let lo = Infinity
    let hi = -Infinity
    for (const s of series || []) {
      if (!s.x.length) continue
      lo = Math.min(lo, s.x[0])
      hi = Math.max(hi, s.x[s.x.length - 1])
    }
    if (lo < hi) setView([lo, hi])
  }, [series && series.length, key])

  latest.current = { props: { series, yRange, vlines, shade, xLabel, yLabel }, view }

  const paint = () => {
    const cv = ref.current
    if (!cv) return
    draw(cv, latest.current.props, latest.current.view, hover.current, palette(cv))
  }

  useEffect(() => {
    paint()
  })

  useEffect(() => {
    paint()
  }, [theme, size])

  useEffect(() => {
    const el = box.current
    if (!el) return
    const ro = new ResizeObserver(() => setSize(el.clientWidth))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const toData = e => {
    const r = ref.current.getBoundingClientRect()
    const pw = r.width - 46 - 14
    const f = (e.clientX - r.left - 46) / pw
    const [a, b] = latest.current.view
    return a + f * (b - a)
  }

  const onMove = e => {
    if (drag.current) {
      const r = ref.current.getBoundingClientRect()
      const pw = r.width - 60
      const [a, b] = drag.current.view
      const dx = ((e.clientX - drag.current.x) / pw) * (b - a)
      setView([a - dx, b - dx])
      return
    }
    hover.current = toData(e)
    paint()
  }

  const onLeave = () => {
    hover.current = null
    drag.current = null
    paint()
  }

  const onDown = e => {
    if (!interactive) return
    drag.current = { x: e.clientX, view: latest.current.view }
    ref.current.setPointerCapture(e.pointerId)
  }

  const onUp = () => {
    drag.current = null
  }

  const onWheel = e => {
    if (!interactive || !(e.ctrlKey || e.metaKey)) return
    e.preventDefault()
    const c = toData(e)
    const k = e.deltaY > 0 ? 1.15 : 1 / 1.15
    const [a, b] = latest.current.view
    setView([c - (c - a) * k, c + (b - c) * k])
  }

  useEffect(() => {
    const cv = ref.current
    if (!cv) return
    cv.addEventListener('wheel', onWheel, { passive: false })
    return () => cv.removeEventListener('wheel', onWheel)
  }, [interactive])

  const labels = (series || []).filter(s => s.label)

  return (
    <div className="plot" ref={box} style={{ height }} title={interactive ? 'کشیدن: جابه‌جایی · Ctrl + چرخ: بزرگ‌نمایی · دوبار کلیک: بازنشانی' : undefined}>
      <canvas
        ref={ref}
        onPointerMove={onMove}
        onPointerLeave={onLeave}
        onPointerDown={onDown}
        onPointerUp={onUp}
        onDoubleClick={() => xRange && setView(xRange)}
      />
      {legend && labels.length > 0 && (
        <div className="legend">
          {labels.map((s, i) => (
            <span key={i}>
              <i style={{ background: `var(--${s.color || 'hi'}, ${s.color})` }} />
              {s.label}
            </span>
          ))}
        </div>
      )}
    </div>
  )
}
