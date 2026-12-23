import { toggleLegend, addPin } from './clicks.js'

// Pan, zoom-by-shift, pins and hover handlers for the canvas element.
export function pointerHandlers(ctx, reset) {
  const { P, cv, V, pd, hov, paint } = ctx
  return {
    onPointerDown: e => {
      pd.current = { x: e.clientX, y: e.clientY, moved: 0 }
      e.currentTarget.setPointerCapture(e.pointerId)
    },
    onPointerUp: e => {
      const d = pd.current
      pd.current = null
      if (!d || d.moved > 4) return
      const r = e.currentTarget.getBoundingClientRect()
      if (!toggleLegend(ctx, e.clientX - r.left, e.clientY - r.top)) addPin(ctx, e.clientX, r)
    },
    onPointerLeave: () => {
      hov.current = null
      paint()
    },
    onPointerMove: e => {
      const r = e.currentTarget.getBoundingClientRect(),
        v = V.current
      hov.current = { x: e.clientX - r.left }
      const d = pd.current
      if (d) {
        d.moved += Math.abs(e.clientX - d.x) + Math.abs(e.clientY - d.y)
        const dx = ((e.clientX - d.x) / (r.width - 68)) * (v.x[1] - v.x[0])
        v.x = [v.x[0] - dx, v.x[1] - dx]
        if (e.shiftKey) {
          const dy = ((e.clientY - d.y) / ((cv.current.clientHeight || P.current.height) - 60)) * (v.y[1] - v.y[0])
          v.y = [v.y[0] + dy, v.y[1] + dy]
          v.zy = true
        }
        d.x = e.clientX
        d.y = e.clientY
      }
      paint()
    },
    onDoubleClick: reset
  }
}
