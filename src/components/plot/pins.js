import { css, fmt } from './shared.js'

export function drawPins({ g, p, m, pw, ph, X, Y, pins }) {
  const mark = (x, y, label) => {
    g.fillStyle = css('--amber')
    g.beginPath()
    g.arc(X(x), Y(y), 5, 0, 7)
    g.fill()
    g.textAlign = 'left'
    g.fillText(label, Math.min(X(x) + 8, m.l + pw - 70), Y(y) - 10)
  }
  p.marks.forEach(M => mark(M.x, M.y, M.label))
  pins.current.forEach(q => mark(q.x, q.y, `(${fmt(q.x)}, ${fmt(q.y)})`))
  if (pins.current.length === 2) {
    const [a, b] = pins.current,
      dx = b.x - a.x,
      dy = b.y - a.y,
      Ls = p.layers[a.li]
    let area = null
    if (Ls && a.li === b.li) {
      area = 0
      for (let i = Math.min(a.bi, b.bi); i < Math.max(a.bi, b.bi); i++)
        area += ((Ls.x[i + 1] - Ls.x[i]) * (Ls.y[i] + Ls.y[i + 1])) / 2
    }
    const txt = `Δx=${fmt(dx)}  Δy=${fmt(dy)}  slope=${dx ? fmt(dy / dx) : '∞'}${area !== null ? `  area=${fmt(Math.abs(area))}` : ''}`
    const bw = g.measureText(txt).width + 20
    g.fillStyle = css('--s2')
    g.strokeStyle = css('--amber')
    g.beginPath()
    g.roundRect(m.l + 8, m.t + ph - 28, bw, 20, 6)
    g.fill()
    g.stroke()
    g.fillStyle = css('--txt')
    g.textAlign = 'left'
    g.fillText(txt, m.l + 18, m.t + ph - 18)
  }
}
