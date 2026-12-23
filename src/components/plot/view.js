// Sizes the canvas and builds the data → pixel mapping used by every drawing step.
export function createView({ P, cv, V, autoY, T }) {
  const p = P.current,
    c = cv.current
  if (!c || !V.current) return null
  const w = c.clientWidth,
    h = c.clientHeight || p.height,
    d = window.devicePixelRatio || 1
  if (c.width !== Math.round(w * d) || c.height !== Math.round(h * d)) {
    c.width = Math.round(w * d)
    c.height = Math.round(h * d)
  }
  const g = c.getContext('2d')
  g.setTransform(d, 0, 0, d, 0, 0)
  g.clearRect(0, 0, w, h)
  const v = V.current
  if (!v.zy) v.y = p.yr ? [...p.yr] : autoY(v.x)
  const m = { l: 54, r: 14, t: p.title ? 28 : 12, b: p.xlabel ? 40 : 26 },
    pw = w - m.l - m.r,
    ph = h - m.t - m.b
  const PX = tv => m.l + ((tv - v.x[0]) / (v.x[1] - v.x[0])) * pw
  const X = x => PX(T(x)),
    Y = y => m.t + ph - ((y - v.y[0]) / (v.y[1] - v.y[0])) * ph
  g.font = '11px Vazirmatn, ui-monospace, sans-serif'
  g.textBaseline = 'middle'
  return { g, p, v, w, h, m, pw, ph, PX, X, Y, T }
}
