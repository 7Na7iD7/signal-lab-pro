import { useEffect } from 'react'
import { paintPlot } from './paint.js'
import { pointerHandlers } from './pointer.js'
import { attachListeners } from './listeners.js'
import { exporters } from './export.js'

// Wires drawing, animation and interaction to the refs owned by <AdvPlot>.
export default function useAdvPlot(refs) {
  const { P, cv, V, T, anim, morph, hid, pins, xRangeOf, resetKey, xr, logx, layers, lastY, interactive } = refs
  const ctx = { ...refs, paint }
  function paint() {
    paintPlot(ctx)
  }

  const reset = () => {
    hid.current.clear()
    const x = xRangeOf()
    V.current = { x: [T(x[0]), T(x[1])], y: [0, 1], zy: false }
    pins.current = []
    paint()
  }
  const rk = `${resetKey}|${xr}|${logx}`
  useEffect(reset, [rk])
  useEffect(() => {
    anim.current = 0
    let t0, id
    const step = t => {
      t0 ??= t
      anim.current = Math.min(1, (t - t0) / 350)
      paint()
      if (anim.current < 1) id = requestAnimationFrame(step)
    }
    id = requestAnimationFrame(step)
    return () => cancelAnimationFrame(id)
  }, [])
  useEffect(paint)
  const dsig = layers.map(L => `${L.y.length}:${L.y[0]}:${L.y[L.y.length >> 1]}:${L.y[L.y.length - 1]}`).join('|')
  useEffect(() => {
    let id
    if (lastY.current && anim.current >= 1) {
      morph.current = { from: lastY.current, t: 0 }
      const t0 = performance.now(),
        step = now => {
          const t = Math.min(1, (now - t0) / 320)
          if (morph.current) morph.current.t = t
          paint()
          if (t < 1) id = requestAnimationFrame(step)
          else morph.current = null
        }
      id = requestAnimationFrame(step)
    }
    lastY.current = layers.map(L => L.y)
    return () => cancelAnimationFrame(id)
  }, [dsig])
  useEffect(() => attachListeners(ctx), [])

  const ev = interactive ? pointerHandlers(ctx, reset) : {}
  return { reset, ev, ...exporters(P, cv) }
}
