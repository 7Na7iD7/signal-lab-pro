import useConvLab1 from './useConvLab1.js'
import ConvLabView2 from './ConvLabView2.jsx'

import { useEffect, useMemo, useRef } from 'react'
import { useLab } from '../../app/store.js'

import { DT_PRESETS, CT_PRESETS, convFramesDT, convSeriesDT, convCT, convFrameCT, product3D } from '../../engine/convolution.js'

import { useSignals, defaults } from './defaults.jsx'

export default function ConvLab() {
  const c = useLab(s => s.conv)
  const patch = useLab(s => s.patch)
  const set = o => patch('conv', o)
  const S = useSignals(c)
  const dt = c.mode === 'dt'
  const [lo, hi] = S.view
  const list = dt ? DT_PRESETS : CT_PRESETS
  const cur = dt ? c.n : c.t

  const stateRef = useRef({})
  stateRef.current = { c, lo, hi, dt }
  useEffect(() => {
    if (!c.playing) return
    let raf = 0
    let last = performance.now()
    let acc = 0
    const loop = now => {
      const { c: cc, lo: a, hi: b, dt: isDt } = stateRef.current
      const d = (now - last) / 1000
      last = now
      if (isDt) {
        acc += d * cc.speed * 2
        if (acc >= 1) {
          acc = 0
          const nx = cc.n + 1 > b ? a : cc.n + 1
          useLab.getState().patch('conv', { n: nx })
        }
      } else {
        const span = b - a
        let t = cc.t + d * cc.speed * (span / 9)
        if (t > b) t = a
        useLab.getState().patch('conv', { t })
      }
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [c.playing, c.mode])

  const { frame, check, data3d, cursorIndex, plotA, plotB, plotC, terms, activePiece, yNow, switchMode } = useConvLab1({ lo, hi, S, dt, c, set })

  return (
    <ConvLabView2 c={c} switchMode={switchMode} list={list} set={set} S={S} dt={dt} cur={cur} lo={lo} hi={hi} plotA={plotA} yNow={yNow} plotB={plotB} plotC={plotC} terms={terms} frame={frame} check={check} activePiece={activePiece} data3d={data3d} cursorIndex={cursorIndex} />
  )
}
