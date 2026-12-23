import { css, col, fmt } from './shared.js'

export function drawHover({ g, p, v, m, pw, ph, X, Y, T, hid, hov }) {
  const hv = hov.current
  if (p.interactive && hv && hv.x >= m.l && hv.x <= m.l + pw) {
    const tv = v.x[0] + ((hv.x - m.l) / pw) * (v.x[1] - v.x[0]),
      rows = []
    g.strokeStyle = css('--t3')
    g.beginPath()
    g.moveTo(hv.x, m.t)
    g.lineTo(hv.x, m.t + ph)
    g.stroke()
    for (const [li, L] of p.layers.entries()) {
      if (hid.current.has(li)) continue
      const disc = L.kind === 'stem' || L.kind === 'dots' || L.kind === 'impulse'
      let bi = -1,
        bd = 1e99
      L.x.forEach((x, i) => {
        const dd = Math.abs(T(x) - tv)
        if (dd < bd && Number.isFinite(L.y[i])) {
          bd = dd
          bi = i
        }
      })
      if (bi < 0 || (disc && Math.abs(X(L.x[bi]) - hv.x) > 16)) continue
      g.fillStyle = col(L.color)
      g.beginPath()
      g.arc(X(L.x[bi]), Y(L.y[bi]), 4, 0, 7)
      g.fill()
      rows.push([L.label || 'y', L.y[bi], L.color, L.x[bi]])
    }
    if (rows.length) {
      const tagX = fmt(p.logx ? 10 ** tv : tv),
        tw = g.measureText(tagX).width + 12,
        yt = fmt(rows[0][1]),
        yw = g.measureText(yt).width + 12,
        ty = Y(rows[0][1])
      g.fillStyle = css('--hi')
      g.beginPath()
      g.roundRect(hv.x - tw / 2, m.t + ph + 1, tw, 16, 5)
      g.fill()
      if (ty >= m.t && ty <= m.t + ph) {
        g.beginPath()
        g.roundRect(m.l - yw - 2, ty - 8, yw, 16, 5)
        g.fill()
      }
      g.fillStyle = '#001'
      g.textAlign = 'center'
      g.fillText(tagX, hv.x, m.t + ph + 9)
      if (ty >= m.t && ty <= m.t + ph) g.fillText(yt, m.l - yw / 2 - 2, ty)
      const bw = 124,
        bx = hv.x > m.l + pw / 2 ? hv.x - bw - 10 : hv.x + 10
      g.fillStyle = css('--s2')
      g.strokeStyle = css('--line')
      g.beginPath()
      g.roundRect(bx, m.t + 6, bw, 18 + rows.length * 15, 6)
      g.fill()
      g.stroke()
      g.textAlign = 'left'
      g.fillStyle = css('--t2')
      g.fillText('x = ' + fmt(rows[0][3]), bx + 8, m.t + 17)
      rows.forEach((r, i) => {
        g.fillStyle = col(r[2])
        g.fillText(`${String(r[0]).slice(0, 10)}: ${fmt(r[1])}`, bx + 8, m.t + 32 + i * 15)
      })
    }
  }
}
