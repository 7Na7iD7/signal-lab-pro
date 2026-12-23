import { nice, css, fmt } from './shared.js'

export function drawGrid({ g, p, v, m, pw, ph, PX, Y }) {
  const xt = p.logx
    ? Array.from({ length: Math.max(0, Math.floor(v.x[1]) - Math.ceil(v.x[0]) + 1) }, (_, i) => Math.ceil(v.x[0]) + i)
    : nice(v.x[0], v.x[1])
  g.strokeStyle = css('--grid')
  g.fillStyle = css('--t3')
  g.lineWidth = 1
  g.textAlign = 'center'
  xt.forEach(t => {
    const x = PX(t)
    g.beginPath()
    g.moveTo(x, m.t)
    g.lineTo(x, m.t + ph)
    g.stroke()
    g.fillText(p.logx ? fmt(10 ** t) : fmt(t), x, m.t + ph + 12)
  })
  if (!p.logx && xt.length > 1) {
    const st = (xt[1] - xt[0]) / 5
    g.save()
    g.globalAlpha = 0.35
    for (let t = xt[0] - st * 5; t <= v.x[1]; t += st) {
      if (t < v.x[0]) continue
      const x = PX(t)
      g.beginPath()
      g.moveTo(x, m.t)
      g.lineTo(x, m.t + ph)
      g.stroke()
    }
    g.restore()
  }
  g.textAlign = 'right'
  nice(v.y[0], v.y[1], 5).forEach(t => {
    const y = Y(t)
    g.beginPath()
    g.moveTo(m.l, y)
    g.lineTo(m.l + pw, y)
    g.stroke()
    g.fillText(fmt(t), m.l - 6, y)
  })
  g.strokeStyle = css('--axis')
  g.strokeRect(m.l, m.t, pw, ph)
}
