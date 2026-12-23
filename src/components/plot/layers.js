import { col, isHex } from './shared.js'

function drawMarks(g, L, kind, pts, Y) {
  pts.forEach(([x, y]) => {
    if (!isFinite(y)) return
    if (kind !== 'dots') {
      g.beginPath()
      g.moveTo(x, Y(0))
      g.lineTo(x, y)
      g.stroke()
    }
    g.beginPath()
    if (kind === 'impulse') {
      const s = y < Y(0) ? 1 : -1
      g.moveTo(x, y)
      g.lineTo(x - 5, y + 9 * s)
      g.lineTo(x + 5, y + 9 * s)
      g.closePath()
    } else g.arc(x, y, L.r ?? (kind === 'dots' ? 3 : 3.6), 0, 7)
    g.fill()
  })
}
function drawCurve(g, L, kind, pts, { m, ph, Y }, c1, lw) {
  const trace = () => {
    g.beginPath()
    let pen = false
    pts.forEach(([x, y]) => {
      if (!isFinite(y)) {
        pen = false
        return
      }
      pen ? g.lineTo(x, y) : g.moveTo(x, y)
      pen = true
    })
  }
  const ga = g.globalAlpha
  g.globalAlpha = 0.14 * ga
  g.lineWidth = lw * 5
  trace()
  g.stroke()
  g.globalAlpha = ga
  g.lineWidth = lw
  g.shadowColor = c1
  g.shadowBlur = kind === 'area' ? 6 : 4
  trace()
  g.stroke()
  g.shadowBlur = 0
  if (kind === 'area' && pts.length) {
    const ok = pts.filter(q => isFinite(q[1]))
    if (ok.length) {
      let f = c1
      if (isHex(c1)) {
        const gr = g.createLinearGradient(0, m.t, 0, m.t + ph)
        gr.addColorStop(0, c1 + '66')
        gr.addColorStop(1, c1 + '00')
        f = gr
      } else g.globalAlpha = L.alpha ?? 0.25
      g.beginPath()
      ok.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)))
      g.lineTo(ok.at(-1)[0], Y(0))
      g.lineTo(ok[0][0], Y(0))
      g.closePath()
      g.fillStyle = f
      g.fill()
    }
  }
}
// While data changes, ease each point from its previous value to the new one.
function blendY(mo, L, li) {
  const f = mo && mo.from[li]
  if (!f || f.length !== L.y.length) return L.y
  const e = 1 - (1 - mo.t) ** 3
  return L.y.map((q, i) => (Number.isFinite(q) && Number.isFinite(f[i]) ? f[i] + (q - f[i]) * e : q))
}
export function drawLayers(view, mo) {
  const { g, p, X, Y, hid } = view
  for (const [li, L] of p.layers.entries()) {
    if (hid.current.has(li)) continue
    const yy = blendY(mo, L, li),
      c1 = col(L.color),
      lw = L.lw ?? L.width ?? 2,
      pts = L.x.map((x, i) => [X(x), Number.isFinite(yy[i]) ? Y(yy[i]) : NaN])
    g.strokeStyle = g.fillStyle = c1
    g.lineWidth = lw
    g.globalAlpha = L.kind === 'area' ? 1 : (L.alpha ?? 1)
    g.setLineDash(L.dash || [])
    const kind = L.kind || 'line'
    if (kind === 'stem' || kind === 'dots' || kind === 'impulse') drawMarks(g, L, kind, pts, Y)
    else drawCurve(g, L, kind, pts, view, c1, lw)
    g.globalAlpha = 1
    g.setLineDash([])
  }
}
