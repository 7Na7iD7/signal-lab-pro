import { css, col, fmt } from './AdvPlot.shared.jsx'
import { layerStats } from '../engine/plotstats.js'

export function drawPins({ g, p, m, pw, ph, X, Y, pins }) {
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
}

export function drawStats({ g, p, v, m, hid }) {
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
}

export function drawHover({ g, p, v, m, pw, ph, X, Y, T, hid, hov }) {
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
