import useAdvPlot from './plot/useAdvPlot.js'
import PlotCanvas from './plot/PlotCanvas.jsx'

import { useRef, useState } from 'react'

export default function AdvPlot(props) {
  const {
    height = 240,
    logx = false,
    title,
    vlines = [],
    hlines = [],
    marks = [],
    resetKey = '',
    interactive = true,
    legend = true,
    tools = true
  } = props
  const layers = props.layers || props.series || []
  const xr = props.xr || props.xRange,
    yr = props.yr || props.yRange
  const xlabel = props.xlabel ?? props.xLabel,
    ylabel = props.ylabel ?? props.yLabel
  const cv = useRef(),
    P = useRef(),
    V = useRef(null),
    hov = useRef(null),
    anim = useRef(1),
    pins = useRef([]),
    pd = useRef(null),
    hid = useRef(new Set()),
    lgb = useRef([]),
    wrap = useRef(),
    morph = useRef(null),
    lastY = useRef(null)
  const [showStats, setShowStats] = useState(false)
  const [isFull, setFull] = useState(false)
  P.current = {
    layers,
    xr,
    yr,
    xlabel,
    ylabel,
    title,
    height,
    logx,
    vlines,
    hlines,
    marks,
    legend,
    interactive,
    showStats
  }
  const T = v => (P.current.logx ? Math.log10(v) : v)

  const xRangeOf = () => {
    const p = P.current
    if (p.xr) return p.xr
    let lo = Infinity,
      hi = -Infinity
    for (const L of p.layers)
      if (L.x.length) {
        lo = Math.min(lo, L.x[0])
        hi = Math.max(hi, L.x[L.x.length - 1])
      }
    return isFinite(lo) && hi > lo ? [lo, hi] : [-1, 1]
  }
  function autoY(vx) {
    let lo = Infinity,
      hi = -Infinity
    for (const [li, L] of P.current.layers.entries()) {
      if (hid.current.has(li)) continue
      const base = L.kind === 'stem' || L.kind === 'impulse' || L.kind === 'area'
      for (let i = 0; i < L.x.length; i++) {
        const t = T(L.x[i]),
          y = L.y[i]
        if (t < vx[0] || t > vx[1] || !Number.isFinite(y)) continue
        lo = Math.min(lo, y)
        hi = Math.max(hi, y)
      }
      if (base && isFinite(lo)) {
        lo = Math.min(lo, 0)
        hi = Math.max(hi, 0)
      }
    }
    if (!isFinite(lo)) return [-1, 1]
    if (hi - lo < 1e-9) {
      lo -= 1
      hi += 1
    }
    const pad = (hi - lo) * 0.1
    return [lo - pad, hi + pad]
  }

  const { reset, ev, png, csv } = useAdvPlot({
    P,
    cv,
    V,
    autoY,
    T,
    anim,
    morph,
    hid,
    pins,
    lgb,
    hov,
    xRangeOf,
    resetKey,
    xr,
    logx,
    layers,
    lastY,
    setFull,
    wrap,
    interactive,
    pd
  })
  return (
    <PlotCanvas
      wrap={wrap}
      cv={cv}
      isFull={isFull}
      height={height}
      ev={ev}
      interactive={interactive}
      tools={tools}
      reset={reset}
      showStats={showStats}
      setShowStats={setShowStats}
      png={png}
      csv={csv}
    />
  )
}
