import { css, col, fmt } from './shared.js'
import { layerStats } from '../../engine/plotstats.js'

export function drawStats({ g, p, v, m, hid }) {
  if (p.showStats) {
    const rows = []
    p.layers.forEach((L, li) => {
      if (hid.current.has(li)) return
      const lo = p.logx ? 10 ** v.x[0] : v.x[0],
        hi = p.logx ? 10 ** v.x[1] : v.x[1],
        s = layerStats(L, lo, hi)
      if (s) rows.push([L, s])
    })
    if (rows.length) {
      g.font = '11px ui-monospace, Menlo, Consolas, monospace'
      const bw = 262,
        bh = 22 + rows.length * 34
      g.fillStyle = css('--s2')
      g.strokeStyle = css('--line')
      g.globalAlpha = 0.96
      g.beginPath()
      g.roundRect(m.l + 8, m.t + 8, bw, bh, 8)
      g.fill()
      g.stroke()
      g.globalAlpha = 1
      g.textAlign = 'left'
      g.fillStyle = css('--t3')
      g.fillText('آمار بازه‌ی دیده‌شده', m.l + 18, m.t + 20)
      rows.forEach(([L, s], i) => {
        const y0 = m.t + 38 + i * 34
        g.fillStyle = col(L.color)
        g.fillRect(m.l + 18, y0 - 4, 8, 8)
        g.fillStyle = css('--txt')
        g.fillText(`${String(L.label || 'y').slice(0, 10)}  min ${fmt(s.min)}  max ${fmt(s.max)}`, m.l + 32, y0)
        g.fillStyle = css('--t2')
        g.fillText(`mean ${fmt(s.mean)}  rms ${fmt(s.rms)}  ∫y ${fmt(s.area)}  ∫y² ${fmt(s.energy)}`, m.l + 32, y0 + 14)
      })
      g.font = '11px Vazirmatn, ui-monospace, sans-serif'
    }
  }
}
