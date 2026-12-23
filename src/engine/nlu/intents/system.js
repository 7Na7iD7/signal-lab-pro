import { unfa } from '../../format.js'
import { has } from '../normalize.js'

export function systemIntent(t, raw) {
  const eq = unfa(raw).match(/y\s*(?:\(\s*[tn]\s*\)|\[\s*n\s*\])?\s*=\s*([A-Za-z0-9_+\-*\/^().,\[\]\s]+)/i)
  const looksSystem = has(t, 'سیستم') || /y\s*=/.test(t)
  if (looksSystem && eq) {
    let src = eq[1].trim().replace(/\[/g, '(').replace(/\]/g, ')')
    const dt = /x\s*\(\s*n|\bn\b/.test(src)
    if (dt) src = src.replace(/\bt\b/g, 'n')
    return {
      ok: true,
      patches: [
        { tab: 'systems' },
        { slice: 'sys', patch: { domain: dt ? 'dt' : 'ct', custom: src, useCustom: true, connect: false } }
      ],
      reply: `سیستم «${src}» را بررسی می‌کنم؛ خطی بودن، تغییرناپذیری با زمان، حافظه و علیت را آزمون می‌کنم.`
    }
  }
  if (has(t, 'سیستم', 'خواص', 'خطی بودن')) {
    const map = [
      [['انتگرال گیر', 'انتگرالگیر', 'انتگرال'], 'ct-int'],
      [['مشتق گیر', 'مشتقگیر', 'مشتق'], 'ct-diff'],
      [['انباشتگر', 'جمع کننده', 'accumulator'], 'dt-acc'],
      [['میانگین'], 'ct-avg']
    ]
    for (const [w, id] of map) {
      if (w.some(x => t.includes(x))) {
        const dt = id.startsWith('dt')
        return {
          ok: true,
          patches: [
            { tab: 'systems' },
            { slice: 'sys', patch: { id, domain: dt ? 'dt' : 'ct', useCustom: false, connect: false } }
          ],
          reply: 'سیستم را باز کردم و خواصش محاسبه شد.'
        }
      }
    }
    return {
      ok: true,
      patches: [{ tab: 'systems' }],
      reply: 'به بخش سیستم‌ها رفتم. یک سیستم انتخاب کن یا رابطه‌ی خودت را بنویس.'
    }
  }
  return null
}
