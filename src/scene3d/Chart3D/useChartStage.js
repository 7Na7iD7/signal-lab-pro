import { useEffect, useState } from 'react'
import { createStage } from '../stage/index.js'
import { attachProbe } from './probe.js'

// Owns the three.js stage for one chart: creation, animation ticker, hover probe and disposal.
export function useChartStage({ host, stage, group, live, anim, setProbe }) {
  const [failed, setFailed] = useState(false)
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
    const detach = attachProbe(st, live, setProbe)
    return () => {
      detach()
      st.dispose()
      stage.current = null
      group.current = null
    }
  }, [])
  return failed
}
