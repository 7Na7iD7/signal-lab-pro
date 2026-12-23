// Resize, wheel zoom and fullscreen listeners. Returns a cleanup function.
export function attachListeners({ P, cv, V, wrap, setFull, paint }) {
  const c = cv.current,
    ro = new ResizeObserver(paint)
  ro.observe(c)
  const wheel = e => {
    if (!P.current.interactive) return
    e.preventDefault()
    const v = V.current,
      r = c.getBoundingClientRect(),
      f = e.deltaY > 0 ? 1.15 : 1 / 1.15
    if (e.shiftKey) {
      const a = v.y,
        mid = (a[0] + a[1]) / 2
      v.y = [mid + (a[0] - mid) * f, mid + (a[1] - mid) * f]
      v.zy = true
    } else {
      const u = (e.clientX - r.left - 54) / (r.width - 68),
        a = v.x,
        pv = a[0] + u * (a[1] - a[0])
      v.x = [pv + (a[0] - pv) * f, pv + (a[1] - pv) * f]
    }
    paint()
  }
  const fsc = () => {
    setFull(document.fullscreenElement === wrap.current)
    setTimeout(paint, 60)
  }
  document.addEventListener('fullscreenchange', fsc)
  c.addEventListener('wheel', wheel, { passive: false })
  return () => {
    ro.disconnect()
    document.removeEventListener('fullscreenchange', fsc)
    c.removeEventListener('wheel', wheel)
  }
}
