import useChart3D1 from './useChart3D1.jsx'
import Chart3DView1 from './Chart3DView1.jsx'
import { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { createStage, cssColor, line, textSprite } from '../stage.js'

import { useLab } from '../../app/store.js'

import { makeRamp, CMAPS, bounds, fmt, contourSegments, colorOf, CMAP_OPTIONS } from './tokens.jsx'

export default function Chart3D({ items, labels = {}, height = 400 }) {
  const host = useRef(null)
  const stage = useRef(null)
  const group = useRef(null)
  const live = useRef({})
  const anim = useRef({ playing: false, p: 1 })
  const [failed, setFailed] = useState(false)
  const theme = useLab(s => s.theme)
  const [cmap, setCmap] = useState('viridis')
  const [wire, setWire] = useState(false)
  const [contours, setContours] = useState(true)
  const [slice, setSlice] = useState(0)
  const [probe, setProbe] = useState(null)
  const [playing, setPlaying] = useState(false)
  const [prog, setProg] = useState(1)
  const key = useMemo(() => items, [items])
  const hasSurf = items.some(i => i.kind === 'surf')
  const hasLine = items.some(i => i.kind === 'line')
  const ramp = useMemo(() => makeRamp(cmap), [cmap])
  const bar = `linear-gradient(to top, ${CMAPS[cmap].join(',')})`
  const zr = useMemo(() => bounds(items).z, [items])

  useEffect(() => {
    const st = createStage(host.current, { camera: [9, 7, 11], target: [0, 2, 0], autoRotate: false })
    if (!st) {
      setFailed(true)
      return
    }
    stage.current = st
    st.tickers.add(dt => {
      const a = anim.current
      if (a.playing) {
        a.p += dt * 0.18
        if (a.p > 1.08) a.p = 0
        live.current.reveal && live.current.reveal(Math.min(1, a.p))
        st.invalidate()
      }
    })
    let raf = 0
    const onMove = e => {
      const L = live.current
      if (!L.surfMeshes || !L.surfMeshes.length) return
      if (raf) return
      raf = requestAnimationFrame(() => {
        raf = 0
        const r = st.renderer.domElement.getBoundingClientRect()
        const ndc = new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1)
        const rc = new THREE.Raycaster()
        rc.setFromCamera(ndc, st.camera)
        const hit = rc.intersectObjects(L.surfMeshes, false)[0]
        if (!hit) {
          L.marker && (L.marker.visible = false)
          setProbe(null)
          st.invalidate()
          return
        }
        const p = hit.point
        L.marker.visible = true
        L.marker.position.copy(p)
        L.drop.geometry.setFromPoints([new THREE.Vector3(p.x, 0, p.z), p])
        L.drop.visible = true
        setProbe(L.toData(p))
        st.invalidate()
      })
    }
    const el = st.renderer.domElement
    el.addEventListener('pointermove', onMove)
    return () => {
      el.removeEventListener('pointermove', onMove)
      if (raf) cancelAnimationFrame(raf)
      st.dispose()
      stage.current = null
      group.current = null
    }
  }, [])

  const { togglePlay, scrub, names } = useChart3D1({ stage, group, host, items, live, labels, ramp, wire, contours, anim, slice, key, theme, setPlaying, setProg, playing })

  return (
    <Chart3DView1 height={height} host={host} failed={failed} stage={stage} probe={probe} labels={labels} hasSurf={hasSurf} zr={zr} bar={bar} names={names} hasLine={hasLine} cmap={cmap} setCmap={setCmap} wire={wire} setWire={setWire} contours={contours} setContours={setContours} slice={slice} live={live} setSlice={setSlice} togglePlay={togglePlay} playing={playing} prog={prog} scrub={scrub} />
  )
}
