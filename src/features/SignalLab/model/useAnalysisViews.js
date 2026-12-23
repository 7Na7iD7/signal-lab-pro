import { useMemo } from 'react'
import { evenOddParts, aliasInfo, sampleHold } from '../../../engine/signals.js'

// Even/odd decomposition and the sampling (A/D, D/A) preview.
export function useAnalysisViews({ sig, signal, dt, view, params }) {
  const eo = useMemo(
    () =>
      sig.evenOdd && !signal.error
        ? evenOddParts(signal, view[0], view[1], dt ? Math.round(view[1] - view[0]) + 1 : 800)
        : null,
    [sig.evenOdd, signal, dt]
  )
  const eoPlots = useMemo(() => {
    if (!eo) return null
    const x = dt ? eo.x.map(Math.round) : eo.x
    const kind = dt ? 'stem' : 'line'
    return {
      even: [{ kind, x, y: eo.even, color: 'green', label: 'xₑ' }],
      odd: [{ kind, x, y: eo.odd, color: 'violet', label: 'xₒ' }]
    }
  }, [eo, dt])

  const samp = useMemo(() => {
    if (!sig.sampling || dt || signal.error) return null
    return sampleHold(signal, sig.Ts, view[0], view[1])
  }, [sig.sampling, sig.Ts, signal, dt])

  const alias = useMemo(() => {
    if (!sig.sampling || dt) return null
    if (!['sin', 'cos', 'sinstep'].includes(sig.base)) return null
    return aliasInfo(params.w * sig.scale, sig.Ts)
  }, [sig.sampling, sig.Ts, sig.base, params.w, sig.scale, dt])
  return { eoPlots, samp, alias }
}
