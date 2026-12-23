import { DT_PRESETS, CT_PRESETS } from '../../convolution.js'
import { has, after } from '../normalize.js'

export function convolutionIntent(t) {
  if (has(t, 'کانولوشن', 'convolution', 'پیچش')) {
    const dt = has(t, 'گسسته', 'discrete', 'dt')
    const ct = has(t, 'پیوسته', 'continuous', 'ct')
    const k = after(t, ['مثال'], null)
    let mode = dt ? 'dt' : ct ? 'ct' : null
    let list = mode === 'ct' ? CT_PRESETS : DT_PRESETS
    const idx = k !== null ? Math.max(0, Math.min(list.length - 1, Math.round(k) - 1)) : 0
    if (!mode) {
      mode = 'dt'
      list = DT_PRESETS
    }
    const pr = list[idx]
    const params = Object.fromEntries(pr.params.map(p => [p.k, p.def]))
    const a = after(t, ['آلفا', 'alpha', 'α'], null)
    if (a !== null && 'a' in params) params.a = a
    return {
      ok: true,
      patches: [
        { tab: 'conv' },
        {
          slice: 'conv',
          patch: { mode, preset: pr.id, params, custom: false, n: 3, t: 2, playing: has(t, 'پخش', 'انیمیشن', 'play') }
        }
      ],
      reply: `مثال «${pr.name}» را باز کردم. لغزنده‌ی n را بکش یا پخش را بزن.`
    }
  }
  return null
}
