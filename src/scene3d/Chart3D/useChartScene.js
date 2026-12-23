import { useEffect } from 'react'
import { buildChart } from './build/index.js'

// Rebuilds the scene contents when data or display options change.
export function useChartScene({
  stage,
  group,
  host,
  live,
  anim,
  slice,
  items,
  labels,
  ramp,
  wire,
  contours,
  key,
  theme
}) {
  useEffect(() => {
    const st = stage.current
    if (!st) return
    if (group.current) st.clear(group.current)
    const built = buildChart({ el: host.current, items, labels, ramp, wire, contours })
    group.current = built.group
    live.current = built.live
    built.live.reveal(anim.current.p)
    built.live.updateSlice && built.live.updateSlice(slice)
    st.scene.add(built.group)
    st.invalidate()
  }, [key, theme, wire, contours, ramp, labels.x, labels.y, labels.z])

  useEffect(() => {
    const L = live.current
    if (L.updateSlice) L.updateSlice(slice)
    stage.current && stage.current.invalidate()
  }, [slice])
}
