import { useMemo } from 'react'
import { DT_PRESETS, CT_PRESETS } from '../../../engine/convolution.js'
import { defaults } from './scenario.js'
import { useConvData } from './useConvData.js'
import { useConvPlots } from './useConvPlots.js'

export function useConvLab({ lo, hi, S, dt, c, set }) {
  const { full, frame, check, data3d, cursorIndex } = useConvData({ lo, hi, S, dt, c })
  const plots = useConvPlots({ full, frame, dt, c, S })
  const terms = useMemo(() => {
    if (!dt || !frame) return null
    const t = []
    frame.k.forEach((k, i) => {
      if (Math.abs(frame.prod[i]) > 1e-12) t.push({ k, a: frame.x[i], b: frame.h[i], p: frame.prod[i] })
    })
    return t
  }, [frame, dt])
  const activePiece = S.closed && S.closed.piece ? S.closed.piece(dt ? Math.round(c.n) : c.t) : -1
  const yNow = frame ? (dt ? frame.sum : frame.area) : 0
  const switchMode = m => {
    const l = m === 'dt' ? DT_PRESETS : CT_PRESETS
    set({
      mode: m,
      preset: l[0].id,
      params: defaults(l[0]),
      playing: false,
      custom: false,
      n: 3,
      t: 2,
      cx: m === 'dt' ? 'u(n) - u(n-4)' : 'u(t) - u(t-2)',
      ch: m === 'dt' ? '0.8^n * u(n)' : 'exp(-t) * u(t)'
    })
  }
  return { frame, check, data3d, cursorIndex, ...plots, terms, activePiece, yNow, switchMode }
}
