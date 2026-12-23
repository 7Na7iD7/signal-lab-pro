import { css, col } from './shared.js'

export function drawLegend({ g, p, m, pw, hid }, lgb) {
  let ly = m.t + 10
  g.textAlign = 'right'
  lgb.current = []
  p.layers.forEach((L, li) => {
    if (!p.legend || !L.label) return
    const off = hid.current.has(li),
      tw = g.measureText(L.label).width
    g.globalAlpha = off ? 0.4 : 1
    g.fillStyle = col(L.color)
    g.fillRect(m.l + pw - 14, ly - 2, 10, 4)
    g.fillStyle = css('--t2')
    g.fillText(L.label, m.l + pw - 20, ly)
    g.globalAlpha = 1
    lgb.current.push({ x: m.l + pw - 28 - tw, y: ly - 8, w: tw + 28, h: 16, i: li })
    ly += 14
  })
}
export function drawTitles({ g, p, m, pw, ph }, h) {
  if (p.title) {
    g.textAlign = 'left'
    g.fillStyle = css('--txt')
    g.font = '600 12px Vazirmatn, sans-serif'
    g.fillText(p.title, m.l, 13)
    g.font = '11px Vazirmatn, ui-monospace, sans-serif'
  }
  g.fillStyle = css('--t3')
  g.textAlign = 'center'
  p.xlabel && g.fillText(p.xlabel, m.l + pw / 2, h - 6)
  if (p.ylabel) {
    g.save()
    g.translate(11, m.t + ph / 2)
    g.rotate(-Math.PI / 2)
    g.fillText(p.ylabel, 0, 0)
    g.restore()
  }
}
