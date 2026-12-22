import SystemLabView1 from './SystemLabView1.jsx'
import { useMemo, useDeferredValue } from 'react'
import { useLab } from '../../app/store.js'

import { CT_SYSTEMS, DT_SYSTEMS, analyze, customSystem, series as serial, parallel, PROP_META, summary } from '../../engine/systems.js'
import { ExprError } from '../../engine/expr.js'

export default function SystemLab() {
  const sys = useLab(s => s.sys)
  const patch = useLab(s => s.patch)
  const set = o => patch('sys', o)
  const dt = sys.domain === 'dt'
  const catalog = dt ? DT_SYSTEMS : CT_SYSTEMS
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

  const sum = res ? summary(res) : null
  const v = dt ? 'n' : 't'

  const changeDomain = d => {
    const list = d === 'dt' ? DT_SYSTEMS : CT_SYSTEMS
    set({ domain: d, id: list[0].id, other: list[Math.min(1, list.length - 1)].id, custom: d === 'dt' ? '2*x(n-1) + x(n)^2' : '', useCustom: false })
  }

  return (
    <SystemLabView1 sys={sys} changeDomain={changeDomain} catalog={catalog} set={set} built={built} dt={dt} v={v} res={res} sum={sum} />
  )
}
