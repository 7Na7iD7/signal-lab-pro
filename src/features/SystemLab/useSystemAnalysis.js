import { useMemo, useDeferredValue } from 'react'
import { analyze, customSystem, series as serial, parallel } from '../../engine/systems.js'
import { ExprError } from '../../engine/expr.js'

// Builds the selected (possibly combined) system and tests its properties.
export function useSystemAnalysis(sys, catalog) {
  const deferred = useDeferredValue(sys.custom)

  const built = useMemo(() => {
    try {
      let a
      if (sys.useCustom) {
        if (!deferred.trim()) return { error: 'رابطه‌ی سیستم را بنویس' }
        a = customSystem(deferred, sys.domain)
      } else a = catalog.find(s => s.id === sys.id) || catalog[0]
      let b = null
      let full = a
      if (sys.connect) {
        b = catalog.find(s => s.id === sys.other) || catalog[0]
        full = sys.kind === 'series' ? serial(a, b) : parallel(a, b)
      }
      return { a, b, full }
    } catch (e) {
      return { error: e instanceof ExprError ? e.message : 'رابطه نامعتبر است' }
    }
  }, [sys.useCustom, deferred, sys.domain, sys.id, sys.connect, sys.kind, sys.other, catalog])

  const res = useMemo(() => {
    if (built.error) return null
    try {
      return analyze(built.full)
    } catch {
      return null
    }
  }, [built])
  return { built, res }
}
