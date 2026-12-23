import { has, after, pick, FOURIER_WAVES, FILTERS } from '../normalize.js'

export function fourierIntent(t) {
  const wave = pick(FOURIER_WAVES, t)
  const filt = pick(FILTERS, t)
  const fourierWords = has(t, 'فوریه', 'هارمونیک', 'موج', 'فیلتر', 'ضریب', 'بشنو', 'صدا', 'گذر')
  if (fourierWords || (wave && !has(t, 'سیگنال'))) {
    const patch = {}
    if (wave) patch.wave = wave
    const n = after(t, ['هارمونیک', 'harmonic'], null)
    if (n !== null) patch.N = Math.max(0, Math.min(60, Math.round(n)))
    if (has(t, 'فیلتر', 'گذر') && filt) patch.filter = filt
    else if (has(t, 'بدون فیلتر')) patch.filter = 'none'
    const wc = after(t, ['قطع'], null)
    if (wc !== null) patch.fparams = { wc }
    const T = after(t, ['دوره'], null)
    if (T !== null && T > 0) patch.T = T
    const play = has(t, 'بشنو', 'پخش', 'صدا')
    const reply = `بخش سری فوریه تنظیم شد${patch.N !== undefined ? ` با ${patch.N} هارمونیک` : ''}${patch.filter && patch.filter !== 'none' ? ' و فیلتر اعمال شد' : ''}.`
    return {
      ok: true,
      patches: [{ tab: 'fourier' }, { slice: 'four', patch }],
      reply,
      play: play ? (patch.filter && patch.filter !== 'none' ? 'output' : 'input') : null
    }
  }
  return null
}
