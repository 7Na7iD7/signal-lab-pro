import { useMemo } from 'react'
import { BASES, baseById, defaultParams, buildSignal, sampleSignal, signalMetrics } from '../../../engine/signals.js'
import { viewOf } from './viewOf.js'
import { useComplexViews } from './useComplexViews.js'
import { useAnalysisViews } from './useAnalysisViews.js'

// Everything the signal lab displays, derived from the stored settings.
export function useSignalModel(sig) {
  const dt = sig.domain === 'dt'
  const base = baseById(sig.base)
  const signal = useMemo(() => buildSignal(sig), [sig])
  const metrics = useMemo(() => (signal.error ? null : signalMetrics(signal)), [signal])
  const view = viewOf(dt)
  const params = { ...defaultParams(sig.base), ...sig.params }

  const data = useMemo(() => sampleSignal(signal, view[0], view[1], 1400), [signal, dt])
  const series = useMemo(() => {
    const out = []
    if (dt) {
      out.push({ kind: 'stem', x: data.x, y: data.y, color: 'hi', label: signal.complex ? 'Re' : 'x[n]' })
    } else {
      if (!signal.complex || true)
        out.push({ kind: 'line', x: data.x, y: data.y, color: 'hi', width: 2.2, label: signal.complex ? 'Re' : 'x(t)' })
      if (signal.impulses.length)
        out.push({
          kind: 'impulse',
          x: signal.impulses.map(i => i.t),
          y: signal.impulses.map(i => i.w),
          color: 'amber',
          label: 'δ'
        })
    }
    return out
  }, [data, signal, dt])
  const list = BASES.filter(b => !(dt && b.complex) || true)
  const classify = metrics
    ? Number.isFinite(metrics.energy)
      ? 'سیگنال انرژی'
      : Number.isFinite(metrics.power)
        ? 'سیگنال توان'
        : 'نه انرژی نه توان'
    : '—'
  const complex = useComplexViews(signal, dt, series)
  const analysis = useAnalysisViews({ sig, signal, dt, view, params })
  return { dt, base, signal, metrics, view, params, data, list, classify, ...complex, ...analysis }
}
