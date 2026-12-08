import { useEffect, useRef } from 'react'

const col = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim() || '#8aa'
const fmt = v => (v !== 0 && (Math.abs(v) >= 1e4 || Math.abs(v) < 0.01) ? v.toExponential(1) : String(+v.toFixed(3)))
function nice(a, b, n = 6) {
  const s = (b - a) / n, p = 10 ** Math.floor(Math.log10(s)), f = s / p
  const st = (f < 1.5 ? 1 : f < 3 ? 2 : f < 7 ? 5 : 10) * p, o = []
  for (let v = Math.ceil(a / st) * st; v <= b + 1e-9; v += st) o.push(+v.toFixed(10))
  return o
}

/* layers: {x,y,color,kind:'line'|'area'|'stem'|'dots',label,lw}  ·  vlines/hlines: {x|y,label}  ·  marks: {x,y,label}
   تعامل: چرخ = زوم افقی · Shift+چرخ = زوم عمودی · کشیدن = جابه‌جایی · دابل‌کلیک = بازنشانی */
export default function AdvPlot({ layers, xr, yr, xlabel, ylabel, title, height = 250, logx = false, vlines = [], hlines = [], marks = [], resetKey = '' }) {
  const cv = useRef(), P = useRef(), V = useRef(null), hov = useRef(null), anim = useRef(1)
  P.current = { layers, xr, yr, xlabel, ylabel, title, height, logx, vlines, hlines, marks }
  const T = v => (P.current.logx ? Math.log10(v) : v)

  function paint() {
    const p = P.current, c = cv.current
    if (!c || !V.current) return
    const w = c.clientWidth, h = p.height, d = window.devicePixelRatio || 1
    if (c.width !== Math.round(w * d) || c.height !== Math.round(h * d)) { c.width = Math.round(w * d); c.height = Math.round(h * d) }
    const g = c.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h)
    const v = V.current; if (!v.zy) v.y = [...p.yr]
    const m = { l: 54, r: 14, t: p.title ? 28 : 12, b: p.xlabel ? 40 : 26 }, pw = w - m.l - m.r, ph = h - m.t - m.b
    const PX = tv => m.l + ((tv - v.x[0]) / (v.x[1] - v.x[0])) * pw
    const X = x => PX(T(x)), Y = y => m.t + ph - ((y - v.y[0]) / (v.y[1] - v.y[0])) * ph
    g.font = '11px Vazirmatn, sans-serif'; g.textBaseline = 'middle'
    const xt = p.logx ? Array.from({ length: Math.max(0, Math.floor(v.x[1]) - Math.ceil(v.x[0]) + 1) }, (_, i) => Math.ceil(v.x[0]) + i) : nice(v.x[0], v.x[1])
    g.strokeStyle = col('--grid'); g.fillStyle = col('--t3'); g.lineWidth = 1; g.textAlign = 'center'
    xt.forEach(t => { const x = PX(t); g.beginPath(); g.moveTo(x, m.t); g.lineTo(x, m.t + ph); g.stroke(); g.fillText(p.logx ? fmt(10 ** t) : fmt(t), x, m.t + ph + 12) })
    g.textAlign = 'right'
    nice(v.y[0], v.y[1], 5).forEach(t => { const y = Y(t); g.beginPath(); g.moveTo(m.l, y); g.lineTo(m.l + pw, y); g.stroke(); g.fillText(fmt(t), m.l - 6, y) })
    g.strokeStyle = col('--axis'); g.strokeRect(m.l, m.t, pw, ph)
    g.save(); g.beginPath(); g.rect(m.l, m.t, pw * anim.current, ph); g.clip()
    const dash = (c2, f) => { g.strokeStyle = g.fillStyle = col(c2); g.setLineDash([5, 4]); f(); g.setLineDash([]) }
    p.hlines.forEach(L => dash('--t3', () => { g.beginPath(); g.moveTo(m.l, Y(L.y)); g.lineTo(m.l + pw, Y(L.y)); g.stroke(); g.textAlign = 'left'; L.label && g.fillText(L.label, m.l + 4, Y(L.y) - 7) }))
    p.vlines.forEach(L => dash('--rose', () => { g.beginPath(); g.moveTo(X(L.x), m.t); g.lineTo(X(L.x), m.t + ph); g.stroke(); g.textAlign = 'left'; L.label && g.fillText(L.label, X(L.x) + 4, m.t + 10) }))
    for (const L of p.layers) {
      const c1 = col(L.color); g.strokeStyle = g.fillStyle = c1; g.lineWidth = L.lw || 2
      const pts = L.x.map((x, i) => [X(x), Y(L.y[i])]).filter(q => isFinite(q[0]) && isFinite(q[1]))
      if (L.kind === 'stem' || L.kind === 'dots') {
        pts.forEach(([x, y]) => { if (L.kind === 'stem') { g.beginPath(); g.moveTo(x, Y(0)); g.lineTo(x, y); g.stroke() } g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill() })
        continue
      }
      g.shadowColor = c1; g.shadowBlur = 6; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); g.shadowBlur = 0
      if (L.kind === 'area' && pts.length) {
        const gr = g.createLinearGradient(0, m.t, 0, m.t + ph); gr.addColorStop(0, c1 + '55'); gr.addColorStop(1, c1 + '00')
        g.lineTo(pts.at(-1)[0], Y(0)); g.lineTo(pts[0][0], Y(0)); g.fillStyle = gr; g.fill()
      }
    }
    g.restore()
    p.marks.forEach(M => { const x = X(M.x), y = Y(M.y); g.fillStyle = g.strokeStyle = col('--amber'); g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); g.textAlign = 'left'; g.fillText(M.label, Math.min(x + 8, m.l + pw - 70), y - 10) })
    const lg = p.layers.filter(L => L.label); let ly = m.t + 10; g.textAlign = 'right'
    lg.forEach(L => { g.fillStyle = col(L.color); g.fillRect(m.l + pw - 14, ly - 2, 10, 4); g.fillStyle = col('--t2'); g.fillText(L.label, m.l + pw - 20, ly); ly += 14 })
    if (p.title) { g.textAlign = 'left'; g.fillStyle = col('--txt'); g.font = '600 12px Vazirmatn, sans-serif'; g.fillText(p.title, m.l, 13); g.font = '11px Vazirmatn, sans-serif' }
    g.fillStyle = col('--t3'); g.textAlign = 'center'; p.xlabel && g.fillText(p.xlabel, m.l + pw / 2, h - 6)
    if (p.ylabel) { g.save(); g.translate(11, m.t + ph / 2); g.rotate(-Math.PI / 2); g.fillText(p.ylabel, 0, 0); g.restore() }
    const hv = hov.current
    if (hv && hv.x >= m.l && hv.x <= m.l + pw) {
      const tv = v.x[0] + ((hv.x - m.l) / pw) * (v.x[1] - v.x[0]), rows = []
      g.strokeStyle = col('--t3'); g.beginPath(); g.moveTo(hv.x, m.t); g.lineTo(hv.x, m.t + ph); g.stroke()
      for (const L of p.layers) {
        if (L.kind === 'stem' || L.kind === 'dots') continue
        let bi = 0, bd = 1e99; L.x.forEach((x, i) => { const dd = Math.abs(T(x) - tv); if (dd < bd) { bd = dd; bi = i } })
        g.fillStyle = col(L.color); g.beginPath(); g.arc(X(L.x[bi]), Y(L.y[bi]), 4, 0, 7); g.fill()
        rows.push([L.label || 'y', L.y[bi], L.color, L.x[bi]])
      }
      if (rows.length) {
        const bw = 118, bx = hv.x > m.l + pw / 2 ? hv.x - bw - 10 : hv.x + 10
        g.fillStyle = col('--s2'); g.strokeStyle = col('--line'); g.beginPath(); g.roundRect(bx, m.t + 6, bw, 18 + rows.length * 15, 6); g.fill(); g.stroke()
        g.textAlign = 'left'; g.fillStyle = col('--t2'); g.fillText('x = ' + fmt(rows[0][3]), bx + 8, m.t + 17)
        rows.forEach((r, i) => { g.fillStyle = col(r[2]); g.fillText(`${r[0].slice(0, 9)}: ${fmt(r[1])}`, bx + 8, m.t + 32 + i * 15) })
      }
    }
  }

  const reset = () => { const p = P.current; V.current = { x: [T(p.xr[0]), T(p.xr[1])], y: [...p.yr], zy: false }; paint() }
  useEffect(() => {
    reset(); anim.current = 0; let t0, id
    const step = t => { t0 ??= t; anim.current = Math.min(1, (t - t0) / 350); paint(); if (anim.current < 1) id = requestAnimationFrame(step) }
    id = requestAnimationFrame(step)
    return () => cancelAnimationFrame(id)
  }, [resetKey])
  useEffect(paint)
  useEffect(() => {
    const c = cv.current, ro = new ResizeObserver(paint); ro.observe(c)
    const wheel = e => {
      e.preventDefault(); const v = V.current, r = c.getBoundingClientRect(), f = e.deltaY > 0 ? 1.15 : 1 / 1.15
      if (e.shiftKey) { const a = v.y, mid = (a[0] + a[1]) / 2; v.y = [mid + (a[0] - mid) * f, mid + (a[1] - mid) * f]; v.zy = true }
      else { const u = (e.clientX - r.left - 54) / (r.width - 68), a = v.x, pv = a[0] + u * (a[1] - a[0]); v.x = [pv + (a[0] - pv) * f, pv + (a[1] - pv) * f] }
      paint()
    }
    c.addEventListener('wheel', wheel, { passive: false }); return () => { ro.disconnect(); c.removeEventListener('wheel', wheel) }
  }, [])
  const pd = useRef(null)
  const ev = {
    onPointerDown: e => { pd.current = { x: e.clientX, y: e.clientY }; e.currentTarget.setPointerCapture(e.pointerId) },
    onPointerUp: () => (pd.current = null),
    onPointerLeave: () => { hov.current = null; paint() },
    onPointerMove: e => {
      const r = e.currentTarget.getBoundingClientRect(), v = V.current; hov.current = { x: e.clientX - r.left }
      if (pd.current) {
        const dx = ((e.clientX - pd.current.x) / (r.width - 68)) * (v.x[1] - v.x[0]); v.x = [v.x[0] - dx, v.x[1] - dx]
        if (e.shiftKey) { const dy = ((e.clientY - pd.current.y) / (P.current.height - 60)) * (v.y[1] - v.y[0]); v.y = [v.y[0] + dy, v.y[1] + dy]; v.zy = true }
        pd.current = { x: e.clientX, y: e.clientY }
      }
      paint()
    },
    onDoubleClick: reset
  }
  const png = () => cv.current.toBlob(b => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = (P.current.title || 'plot').replace(/\W+/g, '_') + '.png'; a.click() })
  return (
    <div className="advp">
      <canvas ref={cv} style={{ height }} {...ev} />
      <div className="advp-tools"><button onClick={reset} title="بازنشانی زوم">⟲</button><button onClick={png} title="ذخیره PNG">PNG</button></div>
    </div>
  )
}
