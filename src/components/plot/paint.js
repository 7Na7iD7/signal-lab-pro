import { createView } from './view.js'
import { drawGrid } from './grid.js'
import { drawGuides } from './guides.js'
import { drawLayers } from './layers.js'
import { drawLegend, drawTitles } from './labels.js'
import { drawPins } from './pins.js'
import { drawStats } from './stats.js'
import { drawHover } from './hover.js'

export function paintPlot(ctx) {
  const { anim, morph, hid, hov, pins, lgb } = ctx
  const view = createView(ctx)
  if (!view) return
  const { g, m, pw, ph, h } = view
  Object.assign(view, { hid, hov, pins })
  drawGrid(view)
  g.save()
  g.beginPath()
  g.rect(m.l, m.t, pw * anim.current, ph)
  g.clip()
  drawGuides(view)
  drawLayers(view, morph.current)
  g.restore()
  drawPins(view)
  drawLegend(view, lgb)
  drawTitles(view, h)
  drawStats(view)
  drawHover(view)
}
