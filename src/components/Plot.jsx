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
  const { series = [], yRange, vlines = [], shade = [], xLabel, yLabel, pins = [], stats = false } = props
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
      if (v) lines.push({ c: col(pal, s.color), t: `${s.label.split(/[ (]/)[0]} = ${fmt(v.y)}`, px: v.x, py: v.y })
    }
    for (const l of lines) {
      if (!Number.isFinite(l.py)) continue
      ctx.fillStyle = l.c
      ctx.beginPath()
      ctx.arc(sx(l.px), sy(l.py), 4, 0, 6.2832)
      ctx.fill()
      ctx.strokeStyle = pal.bg
      ctx.lineWidth = 1.5
      ctx.stroke()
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

  const main = series.find(s => s.kind !== 'area' && s.kind !== 'impulse') || series[0]
  const box = (lines, bx, by, align) => {
    ctx.font = FONT
    const w = Math.max(...lines.map(t => ctx.measureText(t).width)) + 18
    const h = 17 * lines.length + 8
    const x = align === 'right' ? bx - w : bx
    ctx.fillStyle = pal.bg
    ctx.globalAlpha = 0.92
    ctx.fillRect(x, by - h, w, h)
    ctx.globalAlpha = 1
    ctx.strokeStyle = pal.grid
    ctx.strokeRect(x + 0.5, by - h + 0.5, w, h)
    ctx.fillStyle = pal.t2
    ctx.textAlign = 'left'
    lines.forEach((t, i) => ctx.fillText(t, x + 9, by - h + 13 + 17 * i))
  }

  if (pins.length) {
    ctx.save()
    ctx.beginPath()
    ctx.rect(m.l, m.t, pw, ph)
    ctx.clip()
    if (pins.length === 2) {
      const lo = Math.min(pins[0], pins[1])
      const hi2 = Math.max(pins[0], pins[1])
      ctx.fillStyle = pal.amber
      ctx.globalAlpha = 0.1
      ctx.fillRect(sx(lo), m.t, sx(hi2) - sx(lo), ph)
      ctx.globalAlpha = 1
    }
    pins.forEach((x, i) => {
      ctx.strokeStyle = pal.amber
      ctx.lineWidth = 1.4
      ctx.setLineDash([4, 3])
      ctx.beginPath()
      ctx.moveTo(sx(x), m.t)
      ctx.lineTo(sx(x), m.t + ph)
      ctx.stroke()
      ctx.setLineDash([])
      ctx.fillStyle = pal.amber
      ctx.textAlign = 'center'
      ctx.fillText(`${i ? 'B' : 'A'} ${fmt(x)}`, sx(x), m.t + ph - 8)
      if (main) {
        const v = interp(main, x)
        if (v) {
          ctx.beginPath()
          ctx.arc(sx(v.x), sy(v.y), 4.5, 0, 6.2832)
          ctx.fill()
        }
      }
    })
    ctx.restore()
    if (pins.length === 2 && main) {
      const r = measure(main, pins[0], pins[1])
      if (r) box([`dx = ${fmt(r.dx)}`, `dy = ${fmt(r.dy)}`, `slope = ${fmt(r.slope)}`, `${r.discrete ? 'sum' : 'area'} = ${fmt(r.area)}`], m.l + 8, m.t + ph - 22, 'left')
    }
  }

  if (stats && main) {
    const r = summary(main, x0, x1)
    if (r) box([`min = ${fmt(r.min)}`, `max = ${fmt(r.max)}`, `mean = ${fmt(r.mean)}`, `rms = ${fmt(r.rms)}`], m.l + pw - 8, m.t + ph - 22, 'right')
  }
}

function pts(s, a, b) {
  const out = []
  for (let i = 0; i < s.x.length; i++) if (s.x[i] >= a && s.x[i] <= b && Number.isFinite(s.y[i])) out.push([s.x[i], s.y[i]])
  return out
}

function measure(s, a, b) {
  const lo = Math.min(a, b)
  const hi = Math.max(a, b)
  const va = interp(s, lo)
  const vb = interp(s, hi)
  if (!va || !vb) return null
  const discrete = s.kind === 'stem' || s.kind === 'dots'
  const p = pts(s, lo, hi)
  let area = 0
  if (discrete) area = p.reduce((q, v) => q + v[1], 0)
  else {
    const q = [[lo, va.y], ...p.filter(v => v[0] > lo && v[0] < hi), [hi, vb.y]]
    for (let i = 1; i < q.length; i++) area += ((q[i][1] + q[i - 1][1]) / 2) * (q[i][0] - q[i - 1][0])
  }
  return { dx: hi - lo, dy: vb.y - va.y, slope: hi === lo ? 0 : (vb.y - va.y) / (hi - lo), area, discrete }
}

function summary(s, a, b) {
  const p = pts(s, a, b)
  if (!p.length) return null
  let mn = Infinity
  let mx = -Infinity
  let sum = 0
  let sq = 0
  for (const v of p) {
    mn = Math.min(mn, v[1])
    mx = Math.max(mx, v[1])
    sum += v[1]
    sq += v[1] * v[1]
  }
  return { min: mn, max: mx, mean: sum / p.length, rms: Math.sqrt(sq / p.length) }
}

function download(name, href) {
  const a = document.createElement('a')
  a.href = href
  a.download = name
  a.click()
}

function toCSV(series) {
  const list = series.filter(s => s.x && s.x.length)
  if (!list.length) return ''
  const name = (s, i) => (s.label || `series${i + 1}`).replace(/,/g, ' ')
  const same = list.every(s => s.x.length === list[0].x.length && s.x.every((v, i) => v === list[0].x[i]))
  if (same) {
    const rows = ['x,' + list.map(name).join(',')]
    for (let i = 0; i < list[0].x.length; i++) rows.push([list[0].x[i], ...list.map(s => s.y[i])].join(','))
    return rows.join('\n')
  }
  const rows = ['series,x,y']
  list.forEach((s, k) => s.x.forEach((x, i) => rows.push(`${name(s, k)},${x},${s.y[i]}`)))
  return rows.join('\n')
}

export default function Plot({ series, xRange, yRange, height = 240, vlines, shade, xLabel, yLabel, interactive = true, legend = true, tools = true }) {
  const ref = useRef(null)
  const box = useRef(null)
  const theme = useLab(s => s.theme)
  const key = xRange ? `${xRange[0]}|${xRange[1]}` : 'auto'
  const [view, setView] = useState(() => xRange || [-1, 1])
  const [yView, setYView] = useState(null)
  const [pins, setPins] = useState([])
  const [stats, setStats] = useState(false)
  const [hidden, setHidden] = useState(() => new Set())
  const [full, setFull] = useState(false)
  const hover = useRef(null)
  const latest = useRef({})
  const drag = useRef(null)
  const [size, setSize] = useState(0)

  useEffect(() => {
    if (xRange) setView(xRange)
    setPins([])
    setYView(null)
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

  const visible = (series || []).filter((_, i) => !hidden.has(i))
  const yfix = yView || yRange
  latest.current = { props: { series: visible, yRange: yfix, vlines, shade, xLabel, yLabel, pins, stats }, view }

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
    const ro = new ResizeObserver(() => setSize(el.clientWidth + el.clientHeight))
    ro.observe(el)
    const onFs = () => setFull(document.fullscreenElement === el)
    document.addEventListener('fullscreenchange', onFs)
    return () => {
      ro.disconnect()
      document.removeEventListener('fullscreenchange', onFs)
    }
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
      if (Math.abs(e.clientX - drag.current.x) > 3) drag.current.moved = true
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
    drag.current = { x: e.clientX, view: latest.current.view, moved: false }
    ref.current.setPointerCapture(e.pointerId)
  }

  const onUp = e => {
    const d = drag.current
    drag.current = null
    if (!d || d.moved || !interactive) return
    const x = toData(e)
    setPins(p => (p.length >= 2 ? [x] : [...p, x]))
  }

  const yRangeNow = () => {
    const [a, b] = latest.current.view
    return autoY(latest.current.props.series, a, b, latest.current.props.yRange)
  }

  const onWheel = e => {
    if (!interactive) return
    if (e.shiftKey) {
      e.preventDefault()
      const [a, b] = yRangeNow()
      const r = ref.current.getBoundingClientRect()
      const f = 1 - (e.clientY - r.top - 14) / (r.height - 40)
      const c = a + f * (b - a)
      const k = e.deltaY > 0 ? 1.15 : 1 / 1.15
      setYView([c - (c - a) * k, c + (b - c) * k])
      return
    }
    if (!(e.ctrlKey || e.metaKey)) return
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

  const home = () => {
    if (xRange) setView(xRange)
    else {
      let lo = Infinity
      let hi = -Infinity
      for (const s of series || []) {
        if (!s.x.length) continue
        lo = Math.min(lo, s.x[0])
        hi = Math.max(hi, s.x[s.x.length - 1])
      }
      if (lo < hi) setView([lo, hi])
    }
    setYView(null)
    setPins([])
  }

  const zoom = k => {
    const [a, b] = latest.current.view
    const c = (a + b) / 2
    setView([c - ((b - a) / 2) * k, c + ((b - a) / 2) * k])
  }

  const fit = () => {
    const [a, b] = yRangeNow()
    setYView([a, b])
  }

  const png = () => {
    const cv = ref.current
    const out = document.createElement('canvas')
    out.width = cv.width
    out.height = cv.height
    const x = out.getContext('2d')
    x.fillStyle = palette(cv).bg
    x.fillRect(0, 0, out.width, out.height)
    x.drawImage(cv, 0, 0)
    download('plot.png', out.toDataURL('image/png'))
  }

  const csv = () => {
    const text = toCSV(visible)
    if (!text) return
    const url = URL.createObjectURL(new Blob(['\ufeff' + text], { type: 'text/csv;charset=utf-8' }))
    download('plot.csv', url)
    setTimeout(() => URL.revokeObjectURL(url), 2000)
  }

  const fullscreen = () => {
    const el = box.current
    if (document.fullscreenElement) document.exitFullscreen()
    else if (el.requestFullscreen) el.requestFullscreen()
  }

  const toggleSeries = i => {
    setHidden(h => {
      const n = new Set(h)
      if (n.has(i)) n.delete(i)
      else n.add(i)
      return n
    })
  }

  const labels = (series || []).map((s, i) => ({ s, i })).filter(o => o.s.label)

  return (
    <div className={`plot ${full ? 'full' : ''}`} ref={box} style={{ height }}>
      <canvas
        ref={ref}
        onPointerMove={onMove}
        onPointerLeave={onLeave}
        onPointerDown={onDown}
        onPointerUp={onUp}
        onDoubleClick={() => interactive && home()}
      />
      {interactive && tools && (
        <div className="ptools">
          <button onClick={() => zoom(0.6)} title="بزرگ‌نمایی">
            +
          </button>
          <button onClick={() => zoom(1 / 0.6)} title="کوچک‌نمایی">
            −
          </button>
          <button onClick={fit} title="برازش محور عمودی">
            ↕
          </button>
          <button onClick={home} title="بازنشانی نما">
            ⟲
          </button>
          <button className={stats ? 'on' : ''} onClick={() => setStats(v => !v)} title="آمار بازه‌ی دیده‌شده">
            آمار
          </button>
          <button onClick={png}>PNG</button>
          <button onClick={csv}>CSV</button>
          <button onClick={fullscreen} title="تمام‌صفحه">
            ⛶
          </button>
        </div>
      )}
      {interactive && <span className="phint">کلیک: نشانه‌گذاری (دو نشانه ⇒ اختلاف و مساحت) · کشیدن: جابه‌جایی · Ctrl+چرخ: زوم افقی · Shift+چرخ: زوم عمودی · دوبار کلیک: بازنشانی</span>}
      {legend && labels.length > 0 && (
        <div className="legend">
          {labels.map(({ s, i }) => (
            <button key={i} className={hidden.has(i) ? 'off' : ''} onClick={() => toggleSeries(i)} title="نمایش یا پنهان‌کردن">
              <i style={{ background: `var(--${s.color || 'hi'}, ${s.color})` }} />
              {s.label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
