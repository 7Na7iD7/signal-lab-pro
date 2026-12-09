import { useEffect, useRef, useState } from 'react'
import { layerStats } from '../engine/plotstats.js'

const NAMES = new Set(['hi', 'amber', 'rose', 'green', 'violet', 'txt', 't2', 't3'])
const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim() || '#8aa'
const col = c => (!c ? css('--hi') : c.startsWith('--') ? css(c) : NAMES.has(c) ? css('--' + c) : c)
const fmt = v => (v !== 0 && (Math.abs(v) >= 1e4 || Math.abs(v) < 0.01) ? v.toExponential(1) : String(+v.toFixed(3)))
const isHex = c => /^#[0-9a-f]{6}$/i.test(c)
function nice(a, b, n = 6) {
  const s = (b - a) / n, p = 10 ** Math.floor(Math.log10(s)), f = s / p
  const st = (f < 1.5 ? 1 : f < 3 ? 2 : f < 7 ? 5 : 10) * p, o = []
  for (let v = Math.ceil(a / st - 1e-9) * st; v <= b + 1e-9; v += st) o.push(+v.toFixed(10))
  return o
}

/* layers (یا series): {x,y,color,kind:'line'|'area'|'stem'|'dots'|'impulse',label,lw|width,alpha,dash,r}
   xr|xRange · yr|yRange (اگر نباشد خودکار) · vlines/hlines {x|y,label,color} · marks {x,y,label}
   تعامل: چرخ = زوم افقی · Shift+چرخ = زوم عمودی · کشیدن = جابه‌جایی · کلیک = سنجاق (دو سنجاق → Δ، شیب، مساحت) · کلیک روی راهنما = پنهان/نمایش منحنی · دابل‌کلیک = بازنشانی */
export default function AdvPlot(props) {
  const { height = 240, logx = false, title, vlines = [], hlines = [], marks = [], resetKey = '', interactive = true, legend = true, tools = true } = props
  const layers = props.layers || props.series || []
  const xr = props.xr || props.xRange, yr = props.yr || props.yRange
  const xlabel = props.xlabel ?? props.xLabel, ylabel = props.ylabel ?? props.yLabel
  const cv = useRef(), P = useRef(), V = useRef(null), hov = useRef(null), anim = useRef(1), pins = useRef([]), pd = useRef(null), hid = useRef(new Set()), lgb = useRef([]), wrap = useRef(), morph = useRef(null), lastY = useRef(null)
  const [showStats, setShowStats] = useState(false)
  const [isFull, setFull] = useState(false)
  P.current = { layers, xr, yr, xlabel, ylabel, title, height, logx, vlines, hlines, marks, legend, interactive, showStats }
  const T = v => (P.current.logx ? Math.log10(v) : v)

  const xRangeOf = () => {
    const p = P.current
    if (p.xr) return p.xr
    let lo = Infinity, hi = -Infinity
    for (const L of p.layers) if (L.x.length) { lo = Math.min(lo, L.x[0]); hi = Math.max(hi, L.x[L.x.length - 1]) }
    return isFinite(lo) && hi > lo ? [lo, hi] : [-1, 1]
  }
  function autoY(vx) {
    let lo = Infinity, hi = -Infinity
    for (const [li, L] of P.current.layers.entries()) {
      if (hid.current.has(li)) continue
      const base = L.kind === 'stem' || L.kind === 'impulse' || L.kind === 'area'
      for (let i = 0; i < L.x.length; i++) {
        const t = T(L.x[i]), y = L.y[i]
        if (t < vx[0] || t > vx[1] || !Number.isFinite(y)) continue
        lo = Math.min(lo, y); hi = Math.max(hi, y)
      }
      if (base && isFinite(lo)) { lo = Math.min(lo, 0); hi = Math.max(hi, 0) }
    }
    if (!isFinite(lo)) return [-1, 1]
    if (hi - lo < 1e-9) { lo -= 1; hi += 1 }
    const pad = (hi - lo) * 0.1
    return [lo - pad, hi + pad]
  }

  function paint() {
    const p = P.current, c = cv.current
    if (!c || !V.current) return
    const w = c.clientWidth, h = c.clientHeight || p.height, d = window.devicePixelRatio || 1
    if (c.width !== Math.round(w * d) || c.height !== Math.round(h * d)) { c.width = Math.round(w * d); c.height = Math.round(h * d) }
    const g = c.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h)
    const v = V.current; if (!v.zy) v.y = p.yr ? [...p.yr] : autoY(v.x)
    const m = { l: 54, r: 14, t: p.title ? 28 : 12, b: p.xlabel ? 40 : 26 }, pw = w - m.l - m.r, ph = h - m.t - m.b
    const PX = tv => m.l + ((tv - v.x[0]) / (v.x[1] - v.x[0])) * pw
    const X = x => PX(T(x)), Y = y => m.t + ph - ((y - v.y[0]) / (v.y[1] - v.y[0])) * ph
    g.font = '11px Vazirmatn, ui-monospace, sans-serif'; g.textBaseline = 'middle'
    const xt = p.logx ? Array.from({ length: Math.max(0, Math.floor(v.x[1]) - Math.ceil(v.x[0]) + 1) }, (_, i) => Math.ceil(v.x[0]) + i) : nice(v.x[0], v.x[1])
    g.strokeStyle = css('--grid'); g.fillStyle = css('--t3'); g.lineWidth = 1; g.textAlign = 'center'
    xt.forEach(t => { const x = PX(t); g.beginPath(); g.moveTo(x, m.t); g.lineTo(x, m.t + ph); g.stroke(); g.fillText(p.logx ? fmt(10 ** t) : fmt(t), x, m.t + ph + 12) })
    if (!p.logx && xt.length > 1) { const st = (xt[1] - xt[0]) / 5; g.save(); g.globalAlpha = 0.35; for (let t = xt[0] - st * 5; t <= v.x[1]; t += st) { if (t < v.x[0]) continue; const x = PX(t); g.beginPath(); g.moveTo(x, m.t); g.lineTo(x, m.t + ph); g.stroke() } g.restore() }
    g.textAlign = 'right'
    nice(v.y[0], v.y[1], 5).forEach(t => { const y = Y(t); g.beginPath(); g.moveTo(m.l, y); g.lineTo(m.l + pw, y); g.stroke(); g.fillText(fmt(t), m.l - 6, y) })
    g.strokeStyle = css('--axis'); g.strokeRect(m.l, m.t, pw, ph)
    g.save(); g.beginPath(); g.rect(m.l, m.t, pw * anim.current, ph); g.clip()
    const dashed = (cc, f) => { g.strokeStyle = g.fillStyle = col(cc); g.setLineDash([5, 4]); f(); g.setLineDash([]) }
    p.hlines.forEach(L => dashed(L.color || '--t3', () => { g.beginPath(); g.moveTo(m.l, Y(L.y)); g.lineTo(m.l + pw, Y(L.y)); g.stroke(); g.textAlign = 'left'; L.label && g.fillText(L.label, m.l + 4, Y(L.y) - 7) }))
    p.vlines.forEach(L => dashed(L.color || '--rose', () => { g.beginPath(); g.moveTo(X(L.x), m.t); g.lineTo(X(L.x), m.t + ph); g.stroke(); g.textAlign = 'left'; L.label && g.fillText(L.label, X(L.x) + 4, m.t + 10) }))
    const mo = morph.current
    const blendY = (L, li) => { const f = mo && mo.from[li]; if (!f || f.length !== L.y.length) return L.y; const e = 1 - (1 - mo.t) ** 3; return L.y.map((q, i) => (Number.isFinite(q) && Number.isFinite(f[i]) ? f[i] + (q - f[i]) * e : q)) }
    for (const [li, L] of p.layers.entries()) {
      if (hid.current.has(li)) continue
      const yy = blendY(L, li), c1 = col(L.color), lw = L.lw ?? L.width ?? 2, pts = L.x.map((x, i) => [X(x), Number.isFinite(yy[i]) ? Y(yy[i]) : NaN])
      g.strokeStyle = g.fillStyle = c1; g.lineWidth = lw; g.globalAlpha = L.kind === 'area' ? 1 : L.alpha ?? 1; g.setLineDash(L.dash || [])
      const kind = L.kind || 'line'
      if (kind === 'stem' || kind === 'dots' || kind === 'impulse') {
        pts.forEach(([x, y]) => {
          if (!isFinite(y)) return
          if (kind !== 'dots') { g.beginPath(); g.moveTo(x, Y(0)); g.lineTo(x, y); g.stroke() }
          g.beginPath()
          if (kind === 'impulse') { const s = y < Y(0) ? 1 : -1; g.moveTo(x, y); g.lineTo(x - 5, y + 9 * s); g.lineTo(x + 5, y + 9 * s); g.closePath() } else g.arc(x, y, L.r ?? (kind === 'dots' ? 3 : 3.6), 0, 7)
          g.fill()
        })
      } else {
        const trace = () => { g.beginPath(); let pen = false; pts.forEach(([x, y]) => { if (!isFinite(y)) { pen = false; return } pen ? g.lineTo(x, y) : g.moveTo(x, y); pen = true }) }
        const ga = g.globalAlpha; g.globalAlpha = 0.14 * ga; g.lineWidth = lw * 5; trace(); g.stroke(); g.globalAlpha = ga; g.lineWidth = lw
        g.shadowColor = c1; g.shadowBlur = kind === 'area' ? 6 : 4; trace(); g.stroke(); g.shadowBlur = 0
        if (kind === 'area' && pts.length) {
          const ok = pts.filter(q => isFinite(q[1]))
          if (ok.length) {
            let f = c1; if (isHex(c1)) { const gr = g.createLinearGradient(0, m.t, 0, m.t + ph); gr.addColorStop(0, c1 + '66'); gr.addColorStop(1, c1 + '00'); f = gr } else g.globalAlpha = L.alpha ?? 0.25
            g.beginPath(); ok.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.lineTo(ok.at(-1)[0], Y(0)); g.lineTo(ok[0][0], Y(0)); g.closePath(); g.fillStyle = f; g.fill()
          }
        }
      }
      g.globalAlpha = 1; g.setLineDash([])
    }
    g.restore()
    const mark = (x, y, label) => { g.fillStyle = css('--amber'); g.beginPath(); g.arc(X(x), Y(y), 5, 0, 7); g.fill(); g.textAlign = 'left'; g.fillText(label, Math.min(X(x) + 8, m.l + pw - 70), Y(y) - 10) }
    p.marks.forEach(M => mark(M.x, M.y, M.label))
    pins.current.forEach(q => mark(q.x, q.y, `(${fmt(q.x)}, ${fmt(q.y)})`))
    if (pins.current.length === 2) {
      const [a, b] = pins.current, dx = b.x - a.x, dy = b.y - a.y, Ls = p.layers[a.li]
      let area = null
      if (Ls && a.li === b.li) { area = 0; for (let i = Math.min(a.bi, b.bi); i < Math.max(a.bi, b.bi); i++) area += ((Ls.x[i + 1] - Ls.x[i]) * (Ls.y[i] + Ls.y[i + 1])) / 2 }
      const txt = `Δx=${fmt(dx)}  Δy=${fmt(dy)}  slope=${dx ? fmt(dy / dx) : '∞'}${area !== null ? `  area=${fmt(Math.abs(area))}` : ''}`
      const bw = g.measureText(txt).width + 20
      g.fillStyle = css('--s2'); g.strokeStyle = css('--amber'); g.beginPath(); g.roundRect(m.l + 8, m.t + ph - 28, bw, 20, 6); g.fill(); g.stroke()
      g.fillStyle = css('--txt'); g.textAlign = 'left'; g.fillText(txt, m.l + 18, m.t + ph - 18)
    }
    let ly = m.t + 10; g.textAlign = 'right'; lgb.current = []
    p.layers.forEach((L, li) => {
      if (!p.legend || !L.label) return
      const off = hid.current.has(li), tw = g.measureText(L.label).width
      g.globalAlpha = off ? 0.4 : 1; g.fillStyle = col(L.color); g.fillRect(m.l + pw - 14, ly - 2, 10, 4)
      g.fillStyle = css('--t2'); g.fillText(L.label, m.l + pw - 20, ly); g.globalAlpha = 1
      lgb.current.push({ x: m.l + pw - 28 - tw, y: ly - 8, w: tw + 28, h: 16, i: li }); ly += 14
    })
    if (p.title) { g.textAlign = 'left'; g.fillStyle = css('--txt'); g.font = '600 12px Vazirmatn, sans-serif'; g.fillText(p.title, m.l, 13); g.font = '11px Vazirmatn, ui-monospace, sans-serif' }
    g.fillStyle = css('--t3'); g.textAlign = 'center'; p.xlabel && g.fillText(p.xlabel, m.l + pw / 2, h - 6)
    if (p.ylabel) { g.save(); g.translate(11, m.t + ph / 2); g.rotate(-Math.PI / 2); g.fillText(p.ylabel, 0, 0); g.restore() }
    if (p.showStats) {
      const rows = []
      p.layers.forEach((L, li) => {
        if (hid.current.has(li)) return
        const lo = p.logx ? 10 ** v.x[0] : v.x[0], hi = p.logx ? 10 ** v.x[1] : v.x[1], s = layerStats(L, lo, hi)
        if (s) rows.push([L, s])
      })
      if (rows.length) {
        g.font = '11px ui-monospace, Menlo, Consolas, monospace'
        const bw = 262, bh = 22 + rows.length * 34
        g.fillStyle = css('--s2'); g.strokeStyle = css('--line'); g.globalAlpha = 0.96
        g.beginPath(); g.roundRect(m.l + 8, m.t + 8, bw, bh, 8); g.fill(); g.stroke(); g.globalAlpha = 1
        g.textAlign = 'left'; g.fillStyle = css('--t3'); g.fillText('آمار بازه‌ی دیده‌شده', m.l + 18, m.t + 20)
        rows.forEach(([L, s], i) => {
          const y0 = m.t + 38 + i * 34
          g.fillStyle = col(L.color); g.fillRect(m.l + 18, y0 - 4, 8, 8)
          g.fillStyle = css('--txt'); g.fillText(`${String(L.label || 'y').slice(0, 10)}  min ${fmt(s.min)}  max ${fmt(s.max)}`, m.l + 32, y0)
          g.fillStyle = css('--t2'); g.fillText(`mean ${fmt(s.mean)}  rms ${fmt(s.rms)}  ∫y ${fmt(s.area)}  ∫y² ${fmt(s.energy)}`, m.l + 32, y0 + 14)
        })
        g.font = '11px Vazirmatn, ui-monospace, sans-serif'
      }
    }
    const hv = hov.current
    if (p.interactive && hv && hv.x >= m.l && hv.x <= m.l + pw) {
      const tv = v.x[0] + ((hv.x - m.l) / pw) * (v.x[1] - v.x[0]), rows = []
      g.strokeStyle = css('--t3'); g.beginPath(); g.moveTo(hv.x, m.t); g.lineTo(hv.x, m.t + ph); g.stroke()
      for (const [li, L] of p.layers.entries()) {
        if (hid.current.has(li)) continue
        const disc = L.kind === 'stem' || L.kind === 'dots' || L.kind === 'impulse'
        let bi = -1, bd = 1e99; L.x.forEach((x, i) => { const dd = Math.abs(T(x) - tv); if (dd < bd && Number.isFinite(L.y[i])) { bd = dd; bi = i } })
        if (bi < 0 || (disc && Math.abs(X(L.x[bi]) - hv.x) > 16)) continue
        g.fillStyle = col(L.color); g.beginPath(); g.arc(X(L.x[bi]), Y(L.y[bi]), 4, 0, 7); g.fill()
        rows.push([L.label || 'y', L.y[bi], L.color, L.x[bi]])
      }
      if (rows.length) {
        const tagX = fmt(p.logx ? 10 ** tv : tv), tw = g.measureText(tagX).width + 12, yt = fmt(rows[0][1]), yw = g.measureText(yt).width + 12, ty = Y(rows[0][1])
        g.fillStyle = css('--hi'); g.beginPath(); g.roundRect(hv.x - tw / 2, m.t + ph + 1, tw, 16, 5); g.fill()
        if (ty >= m.t && ty <= m.t + ph) { g.beginPath(); g.roundRect(m.l - yw - 2, ty - 8, yw, 16, 5); g.fill() }
        g.fillStyle = '#001'; g.textAlign = 'center'; g.fillText(tagX, hv.x, m.t + ph + 9); if (ty >= m.t && ty <= m.t + ph) g.fillText(yt, m.l - yw / 2 - 2, ty)
        const bw = 124, bx = hv.x > m.l + pw / 2 ? hv.x - bw - 10 : hv.x + 10
        g.fillStyle = css('--s2'); g.strokeStyle = css('--line'); g.beginPath(); g.roundRect(bx, m.t + 6, bw, 18 + rows.length * 15, 6); g.fill(); g.stroke()
        g.textAlign = 'left'; g.fillStyle = css('--t2'); g.fillText('x = ' + fmt(rows[0][3]), bx + 8, m.t + 17)
        rows.forEach((r, i) => { g.fillStyle = col(r[2]); g.fillText(`${String(r[0]).slice(0, 10)}: ${fmt(r[1])}`, bx + 8, m.t + 32 + i * 15) })
      }
    }
  }

  const reset = () => { hid.current.clear(); const x = xRangeOf(); V.current = { x: [T(x[0]), T(x[1])], y: [0, 1], zy: false }; pins.current = []; paint() }
  const rk = `${resetKey}|${xr}|${logx}`
  useEffect(reset, [rk])
  useEffect(() => {
    anim.current = 0; let t0, id
    const step = t => { t0 ??= t; anim.current = Math.min(1, (t - t0) / 350); paint(); if (anim.current < 1) id = requestAnimationFrame(step) }
    id = requestAnimationFrame(step); return () => cancelAnimationFrame(id)
  }, [])
  useEffect(paint)
  const dsig = layers.map(L => `${L.y.length}:${L.y[0]}:${L.y[L.y.length >> 1]}:${L.y[L.y.length - 1]}`).join('|')
  useEffect(() => {
    let id
    if (lastY.current && anim.current >= 1) {
      morph.current = { from: lastY.current, t: 0 }
      const t0 = performance.now(), step = now => { const t = Math.min(1, (now - t0) / 320); if (morph.current) morph.current.t = t; paint(); if (t < 1) id = requestAnimationFrame(step); else morph.current = null }
      id = requestAnimationFrame(step)
    }
    lastY.current = layers.map(L => L.y)
    return () => cancelAnimationFrame(id)
  }, [dsig])
  useEffect(() => {
    const c = cv.current, ro = new ResizeObserver(paint); ro.observe(c)
    const wheel = e => {
      if (!P.current.interactive) return
      e.preventDefault(); const v = V.current, r = c.getBoundingClientRect(), f = e.deltaY > 0 ? 1.15 : 1 / 1.15
      if (e.shiftKey) { const a = v.y, mid = (a[0] + a[1]) / 2; v.y = [mid + (a[0] - mid) * f, mid + (a[1] - mid) * f]; v.zy = true }
      else { const u = (e.clientX - r.left - 54) / (r.width - 68), a = v.x, pv = a[0] + u * (a[1] - a[0]); v.x = [pv + (a[0] - pv) * f, pv + (a[1] - pv) * f] }
      paint()
    }
    const fsc = () => { setFull(document.fullscreenElement === wrap.current); setTimeout(paint, 60) }
    document.addEventListener('fullscreenchange', fsc)
    c.addEventListener('wheel', wheel, { passive: false }); return () => { ro.disconnect(); document.removeEventListener('fullscreenchange', fsc); c.removeEventListener('wheel', wheel) }
  }, [])
  const ev = !interactive ? {} : {
    onPointerDown: e => { pd.current = { x: e.clientX, y: e.clientY, moved: 0 }; e.currentTarget.setPointerCapture(e.pointerId) },
    onPointerUp: e => {
      const d = pd.current; pd.current = null
      if (!d || d.moved > 4) return
      const r = e.currentTarget.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top
      const hit = lgb.current.find(q => px >= q.x && px <= q.x + q.w && py >= q.y && py <= q.y + q.h)
      if (hit) { hid.current.has(hit.i) ? hid.current.delete(hit.i) : hid.current.add(hit.i); V.current.zy || (V.current.y = P.current.yr ? [...P.current.yr] : autoY(V.current.x)); paint(); return }
      const v = V.current, tv = v.x[0] + ((e.clientX - r.left - 54) / (r.width - 68)) * (v.x[1] - v.x[0])
      const li = P.current.layers.findIndex((l, j) => l.kind !== 'area' && l.x.length && !hid.current.has(j)); if (li < 0) return
      const L = P.current.layers[li]
      let bi = 0, bd = 1e99; L.x.forEach((x, i) => { const dd = Math.abs(T(x) - tv); if (dd < bd && Number.isFinite(L.y[i])) { bd = dd; bi = i } })
      pins.current = [...(pins.current.length >= 2 ? [] : pins.current), { x: L.x[bi], y: L.y[bi], li, bi }]; paint()
    },
    onPointerLeave: () => { hov.current = null; paint() },
    onPointerMove: e => {
      const r = e.currentTarget.getBoundingClientRect(), v = V.current; hov.current = { x: e.clientX - r.left }
      const d = pd.current
      if (d) {
        d.moved += Math.abs(e.clientX - d.x) + Math.abs(e.clientY - d.y)
        const dx = ((e.clientX - d.x) / (r.width - 68)) * (v.x[1] - v.x[0]); v.x = [v.x[0] - dx, v.x[1] - dx]
        if (e.shiftKey) { const dy = ((e.clientY - d.y) / ((cv.current.clientHeight || P.current.height) - 60)) * (v.y[1] - v.y[0]); v.y = [v.y[0] + dy, v.y[1] + dy]; v.zy = true }
        d.x = e.clientX; d.y = e.clientY
      }
      paint()
    },
    onDoubleClick: reset
  }
  const save = (name, href) => { const a = document.createElement('a'); a.href = href; a.download = name; a.click() }
  const base = () => (P.current.title || P.current.ylabel || 'plot').replace(/\W+/g, '_')
  const png = () => cv.current.toBlob(b => save(base() + '.png', URL.createObjectURL(b)))
  const csv = () => {
    const rows = P.current.layers.flatMap((L, i) => [`# ${L.label || 'series' + (i + 1)}`, 'x,y', ...L.x.map((x, j) => `${x},${L.y[j]}`)])
    save(base() + '.csv', URL.createObjectURL(new Blob([rows.join('\n')], { type: 'text/csv' })))
  }
  return (
    <div className="advp" ref={wrap}>
      <canvas ref={cv} style={{ height: isFull ? 'calc(100vh - 24px)' : height }} {...ev} />
      {interactive && tools && <div className="advp-tools"><button onClick={reset} title="بازنشانی زوم و سنجاق‌ها">⟲</button><button className={showStats ? 'on' : ''} onClick={() => setShowStats(v => !v)} title="پنل آمار بازه‌ی دیده‌شده">Σ</button>
        <button onClick={png} title="ذخیره PNG">PNG</button><button onClick={csv} title="ذخیره CSV">CSV</button>
        <button className={isFull ? 'on' : ''} onClick={() => (document.fullscreenElement ? document.exitFullscreen() : wrap.current.requestFullscreen?.())} title="تمام‌صفحه (Esc برای خروج)">⛶</button></div>}
    </div>
  )
}
