import { useMemo, useRef, useState } from 'react'
import { useLab } from '../../app/store.js'
import ChartView from './ChartView.jsx'
import { makeRamp, CMAPS, bounds } from './tokens.js'
import { useChartStage } from './useChartStage.js'
import { useChartScene } from './useChartScene.js'
import { usePlayback } from './usePlayback.js'

export default function Chart3D({ items, labels = {}, height = 400 }) {
  const host = useRef(null)
  const stage = useRef(null)
  const group = useRef(null)
  const live = useRef({})
  const anim = useRef({ playing: false, p: 1 })
  const theme = useLab(s => s.theme)
  const [cmap, setCmap] = useState('viridis')
  const [wire, setWire] = useState(false)
  const [contours, setContours] = useState(true)
  const [slice, setSlice] = useState(0)
  const [probe, setProbe] = useState(null)
  const key = useMemo(() => items, [items])
  const hasSurf = items.some(i => i.kind === 'surf')
  const hasLine = items.some(i => i.kind === 'line')
  const ramp = useMemo(() => makeRamp(cmap), [cmap])
  const bar = `linear-gradient(to top, ${CMAPS[cmap].join(',')})`
  const zr = useMemo(() => bounds(items).z, [items])
  const failed = useChartStage({ host, stage, group, live, anim, setProbe })
  const { playing, prog, togglePlay, scrub } = usePlayback({ anim, live, stage })
  useChartScene({ stage, group, host, live, anim, slice, items, labels, ramp, wire, contours, key, theme })
  const names = items.filter(i => i.label)

  return (
    <ChartView
      height={height}
      host={host}
      failed={failed}
      stage={stage}
      probe={probe}
      labels={labels}
      hasSurf={hasSurf}
      zr={zr}
      bar={bar}
      names={names}
      hasLine={hasLine}
      cmap={cmap}
      setCmap={setCmap}
      wire={wire}
      setWire={setWire}
      contours={contours}
      setContours={setContours}
      slice={slice}
      live={live}
      setSlice={setSlice}
      togglePlay={togglePlay}
      playing={playing}
      prog={prog}
      scrub={scrub}
    />
  )
}
