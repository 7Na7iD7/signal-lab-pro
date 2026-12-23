import { useEffect, useRef } from 'react'
import { useLab } from '../../../app/store.js'

// Space toggles play; while playing, the cursor advances every animation frame.
export function usePlayback({ c, lo, hi, dt }) {
  useEffect(() => {
    const onKey = e => {
      if (e.code !== 'Space' || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return
      if (useLab.getState().tab !== 'conv') return
      e.preventDefault()
      useLab.getState().patch('conv', { playing: !useLab.getState().conv.playing })
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])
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
}
