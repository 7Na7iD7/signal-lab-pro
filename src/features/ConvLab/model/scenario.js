import { useMemo } from 'react'
import { DT_PRESETS, CT_PRESETS, ctSignalFrom } from '../../../engine/convolution.js'
import { compileSignal } from '../../../engine/expr.js'

export const defaults = p => Object.fromEntries(p.params.map(q => [q.k, q.def]))

export function useSignals(c) {
  return useMemo(() => {
    const dt = c.mode === 'dt'
    const list = dt ? DT_PRESETS : CT_PRESETS
    const preset = list.find(p => p.id === c.preset) || list[0]
    const params = { ...defaults(preset), ...c.params }
    try {
      if (c.custom) {
        if (dt) {
          const a = compileSignal(c.cx, 'dt', {}, []).make({})
          const b = compileSignal(c.ch, 'dt', {}, []).make({})
          return { dt, preset, params, fx: a, fh: b, view: [-4, 20], closed: null, error: null }
        }
        const sx = ctSignalFrom(c.cx)
        const sh = ctSignalFrom(c.ch)
        return { dt, preset, params, sx, sh, view: [-2, 8], closed: null, error: null }
      }
      if (dt)
        return {
          dt,
          preset,
          params,
          fx: preset.x(params),
          fh: preset.h(params),
          view: preset.view,
          closed: preset.closed(params),
          error: null
        }
      return {
        dt,
        preset,
        params,
        sx: ctSignalFrom(preset.x(params)),
        sh: ctSignalFrom(preset.h(params)),
        view: preset.view,
        closed: preset.closed(params),
        error: null
      }
    } catch (e) {
      return { dt, preset, params, error: e.message || 'عبارت نامعتبر است', view: preset.view }
    }
  }, [c.mode, c.preset, c.params, c.custom, c.cx, c.ch])
}
