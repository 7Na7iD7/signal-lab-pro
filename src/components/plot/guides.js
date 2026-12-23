import { col } from './shared.js'

// Dashed reference lines (hlines / vlines).
export function drawGuides({ g, p, m, pw, ph, X, Y }) {
  const dashed = (cc, f) => {
    g.strokeStyle = g.fillStyle = col(cc)
    g.setLineDash([5, 4])
    f()
    g.setLineDash([])
  }
  p.hlines.forEach(L =>
    dashed(L.color || '--t3', () => {
      g.beginPath()
      g.moveTo(m.l, Y(L.y))
      g.lineTo(m.l + pw, Y(L.y))
      g.stroke()
      g.textAlign = 'left'
      L.label && g.fillText(L.label, m.l + 4, Y(L.y) - 7)
    })
  )
  p.vlines.forEach(L =>
    dashed(L.color || '--rose', () => {
      g.beginPath()
      g.moveTo(X(L.x), m.t)
      g.lineTo(X(L.x), m.t + ph)
      g.stroke()
      g.textAlign = 'left'
      L.label && g.fillText(L.label, X(L.x) + 4, m.t + 10)
    })
  )
}
