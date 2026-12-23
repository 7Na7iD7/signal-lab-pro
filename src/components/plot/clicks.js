// Toggles a series when its legend entry is clicked. Returns true if the click was handled.
export function toggleLegend({ lgb, hid, V, P, autoY, paint }, px, py) {
  const hit = lgb.current.find(q => px >= q.x && px <= q.x + q.w && py >= q.y && py <= q.y + q.h)
  if (!hit) return false
  hid.current.has(hit.i) ? hid.current.delete(hit.i) : hid.current.add(hit.i)
  V.current.zy || (V.current.y = P.current.yr ? [...P.current.yr] : autoY(V.current.x))
  paint()
  return true
}
// Pins the data point nearest to the clicked x position (two pins give Δ, slope and area).
export function addPin({ V, P, T, hid, pins, paint }, clientX, r) {
  const v = V.current,
    tv = v.x[0] + ((clientX - r.left - 54) / (r.width - 68)) * (v.x[1] - v.x[0])
  const li = P.current.layers.findIndex((l, j) => l.kind !== 'area' && l.x.length && !hid.current.has(j))
  if (li < 0) return
  const L = P.current.layers[li]
  let bi = 0,
    bd = 1e99
  L.x.forEach((x, i) => {
    const dd = Math.abs(T(x) - tv)
    if (dd < bd && Number.isFinite(L.y[i])) {
      bd = dd
      bi = i
    }
  })
  pins.current = [...(pins.current.length >= 2 ? [] : pins.current), { x: L.x[bi], y: L.y[bi], li, bi }]
  paint()
}
