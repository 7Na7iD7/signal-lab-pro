import { defaultParams } from '../../signals.js'
import { has, after, pick, BASES } from '../normalize.js'

export function signalIntent(t) {
  const base = pick(BASES, t)
  if (base || has(t, 'سیگنال')) {
    if (!base)
      return {
        ok: true,
        patches: [{ tab: 'signals' }],
        reply: 'به بخش سیگنال‌ها رفتم. نوع سیگنال را بگو، مثلاً «سینوسی با فرکانس ۳».'
      }
    const dt = has(t, 'گسسته', 'discrete')
    const patch = {
      base,
      domain: dt ? 'dt' : 'ct',
      params: defaultParams(base),
      A: 1,
      t0: 0,
      flip: false,
      scale: 1
    }
    const A = after(t, ['دامنه', 'ضریب', 'amplitude'], null)
    if (A !== null) patch.A = A
    const w = after(t, ['فرکانس', 'ω', 'omega', 'w'], null)
    if (w !== null && 'w' in patch.params) patch.params = { ...patch.params, w }
    const b = after(t, ['نرخ', 'b'], null)
    if (b !== null && 'b' in patch.params) patch.params = { ...patch.params, b }
    const W = after(t, ['پهنا', 'عرض'], null)
    if (W !== null && 'W' in patch.params) patch.params = { ...patch.params, W }
    const d = after(t, ['تاخیر', 'تأخیر', 'شیفت', 'جابجایی', 'delay'], null)
    if (d !== null) patch.t0 = d
    const adv = after(t, ['جلو', 'پیشروی'], null)
    if (adv !== null) patch.t0 = -adv
    if (has(t, 'وارونه', 'معکوس', 'برعکس', 'قرینه')) patch.flip = true
    const sc = after(t, ['مقیاس'], null)
    if (sc !== null && sc > 0) patch.scale = sc
    return {
      ok: true,
      patches: [{ tab: 'signals' }, { slice: 'sig', patch }],
      reply: 'سیگنال ساخته شد؛ ویژگی‌ها و نمودار را ببین.'
    }
  }
  return null
}
