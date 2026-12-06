import { unfa } from './format.js'
import { defaultParams } from './signals.js'
import { DT_PRESETS, CT_PRESETS } from './convolution.js'

export function normalize(text) {
  return unfa(text)
    .toLowerCase()
    .replace(/ي/g, 'ی')
    .replace(/ك/g, 'ک')
    .replace(/[ً-ْـ]/g, '')
    .replace(/[‌‏‎]/g, ' ')
    .replace(/ة/g, 'ه')
    .replace(/[؟?!،,؛]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

const NUM = '(-?\\d+(?:\\.\\d+)?)'

function after(t, words, def = null) {
  for (const w of words) {
    const m = t.match(new RegExp(`${w}\\s*(?:برابر|=|:|را|ی)?\\s*(?:منفی\\s*)?${NUM}`))
    if (m) {
      const neg = /منفی/.test(m[0]) && !m[1].startsWith('-')
      return (neg ? -1 : 1) * parseFloat(m[1])
    }
    const m2 = t.match(new RegExp(`${NUM}\\s*${w}`))
    if (m2) return parseFloat(m2[1])
  }
  return def
}

const has = (t, ...words) => words.some(w => t.includes(w))

export const SUGGESTIONS = [
  'سینوسی با فرکانس ۵ و دامنه ۲ نشان بده',
  'پله واحد با تاخیر ۳',
  'سیستم y = 2*x(t-1) + 1 را بررسی کن',
  'کانولوشن مثال ۲ جزوه',
  'موج مربعی با ۱۵ هارمونیک',
  'موج مربعی را از فیلتر پایین‌گذر عبور بده',
  'قلب بکش با ۴۰ دایره',
  'تم روشن'
]

const FOURIER_WAVES = [
  [['مربعی', 'square'], 'square'],
  [['قطار پالس', 'پالس'], 'pulse'],
  [['مثلثی', 'triangle'], 'triangle'],
  [['دندانه', 'saw'], 'saw'],
  [['تمام موج', 'تمام‌موج'], 'fullwave'],
  [['نیم موج', 'نیم‌موج'], 'halfwave']
]

const SHAPES = [
  [['قلب', 'heart'], 'heart'],
  [['ستاره', 'star'], 'star'],
  [['بی نهایت', 'بینهایت', 'infinity'], 'infinity'],
  [['پروانه', 'butterfly'], 'butterfly'],
  [['مربع', 'square'], 'square'],
  [['گره', 'سه پر', 'trefoil'], 'trefoil']
]

const BASES = [
  [['نمایی مختلط', 'complex exp'], 'cexp'],
  [['سینوسی نمایی', 'میرا'], 'sinexp'],
  [['سینوسی وله', 'سینوس وله'], 'sinstep'],
  [['نمایی', 'exp'], 'exp'],
  [['کسینوس', 'cos'], 'cos'],
  [['سینوس', 'سینوسی', 'sin'], 'sin'],
  [['پله', 'step'], 'step'],
  [['پالس', 'pulse'], 'pulse'],
  [['ضربه', 'دلتا', 'impulse', 'delta'], 'impulse'],
  [['شیب', 'ramp'], 'ramp'],
  [['سینک', 'sinc'], 'sinc'],
  [['مثلث', 'tri'], 'tri']
]

function pick(table, t) {
  for (const [words, id] of table) if (words.some(w => t.includes(w))) return id
  return null
}

const FILTERS = [
  [['پایین گذر ایده', 'پایین‌گذر ایده'], 'ideal'],
  [['پایین گذر', 'پایین‌گذر', 'lowpass', 'low pass'], 'lp'],
  [['بالا گذر', 'بالاگذر', 'highpass', 'high pass'], 'hp'],
  [['میان گذر', 'میان‌گذر', 'bandpass'], 'bp'],
  [['مشتق'], 'diff'],
  [['انتگرال'], 'int'],
  [['تاخیر', 'تأخیر', 'delay'], 'delay']
]

export function interpret(raw) {
  const t = normalize(raw)
  const out = { ok: true, patches: [], reply: '', play: null }
  if (!t) return { ok: false, patches: [], reply: 'چیزی بنویس تا اجرا کنم.' }

  if (/^(کمک|راهنما|help)/.test(t)) {
    return {
      ok: true,
      patches: [],
      reply:
        'می‌توانم سیگنال بسازم، سیستم را بررسی کنم، مثال کانولوشن را باز کنم، موج فوریه با هارمونیک و فیلتر بسازم و شکل دلخواه را با چرخ‌های فوریه بکشم. نمونه‌ها را در فهرست پایین ببین.'
    }
  }

  if (/تم\s*(روشن|سفید)|light/.test(t)) return { ok: true, patches: [{ theme: 'light' }], reply: 'تم روشن شد.' }
  if (/تم\s*(تاریک|شب)|dark/.test(t)) return { ok: true, patches: [{ theme: 'dark' }], reply: 'تم تاریک شد.' }

  const eq = unfa(raw).match(/y\s*(?:\(\s*[tn]\s*\)|\[\s*n\s*\])?\s*=\s*([A-Za-z0-9_+\-*\/^().,\[\]\s]+)/i)
  const looksSystem = has(t, 'سیستم') || /y\s*=/.test(t)
  if (looksSystem && eq) {
    let src = eq[1].trim().replace(/\[/g, '(').replace(/\]/g, ')')
    const dt = /x\s*\(\s*n|\bn\b/.test(src)
    if (dt) src = src.replace(/\bt\b/g, 'n')
    return {
      ok: true,
      patches: [{ tab: 'systems' }, { slice: 'sys', patch: { domain: dt ? 'dt' : 'ct', custom: src, useCustom: true, connect: false } }],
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
          patches: [{ tab: 'systems' }, { slice: 'sys', patch: { id, domain: dt ? 'dt' : 'ct', useCustom: false, connect: false } }],
          reply: 'سیستم را باز کردم و خواصش محاسبه شد.'
        }
      }
    }
    return { ok: true, patches: [{ tab: 'systems' }], reply: 'به بخش سیستم‌ها رفتم. یک سیستم انتخاب کن یا رابطه‌ی خودت را بنویس.' }
  }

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
      patches: [{ tab: 'conv' }, { slice: 'conv', patch: { mode, preset: pr.id, params, custom: false, n: 3, t: 2, playing: has(t, 'پخش', 'انیمیشن', 'play') } }],
      reply: `مثال «${pr.name}» را باز کردم. لغزنده‌ی n را بکش یا پخش را بزن.`
    }
  }

  if (has(t, 'پایتون', 'python', 'متلب', 'matlab', 'کد نویسی', 'کامپایلر')) {
    return { ok: true, patches: [{ tab: 'code' }], reply: 'به تب کد رفتم. Python واقعی با numpy و scipy و matplotlib اجرا می‌شود و نمودار دوبعدی و سه‌بعدی تعاملی می‌کشد.' }
  }

  const epiShape = pick(SHAPES, t)
  if (has(t, 'چرخ', 'دایره', 'بکش', 'epicycle', 'رسم') && (epiShape || has(t, 'چرخ', 'دایره'))) {
    const count = after(t, ['دایره', 'چرخ'], null)
    const patch = { custom: null }
    if (epiShape) patch.shape = epiShape
    if (count !== null) patch.count = Math.max(1, Math.min(201, Math.round(count)))
    if (has(t, 'سه بعدی', '3d')) patch.view3d = true
    return {
      ok: true,
      patches: [{ tab: 'epi' }, { slice: 'epi', patch }],
      reply: `چرخ‌های فوریه برای ${epiShape ? 'این شکل' : 'شکل فعلی'} تنظیم شد. هر چه دایره‌ها بیشتر، منحنی دقیق‌تر.`
    }
  }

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
    return { ok: true, patches: [{ tab: 'fourier' }, { slice: 'four', patch }], reply, play: play ? (patch.filter && patch.filter !== 'none' ? 'output' : 'input') : null }
  }

  const base = pick(BASES, t)
  if (base || has(t, 'سیگنال')) {
    if (!base) return { ok: true, patches: [{ tab: 'signals' }], reply: 'به بخش سیگنال‌ها رفتم. نوع سیگنال را بگو، مثلاً «سینوسی با فرکانس ۳».' }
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
    return { ok: true, patches: [{ tab: 'signals' }, { slice: 'sig', patch }], reply: 'سیگنال ساخته شد؛ ویژگی‌ها و نمودار را ببین.' }
  }

  if (epiShape) {
    return { ok: true, patches: [{ tab: 'epi' }, { slice: 'epi', patch: { shape: epiShape, custom: null } }], reply: 'شکل را با چرخ‌های فوریه کشیدم.' }
  }

  out.ok = false
  out.reply = 'متوجه نشدم. مثلاً بنویس: «موج مربعی با ۱۵ هارمونیک» یا «سیستم y = x(t-1) + 1». برای فهرست نمونه «کمک» را بزن.'
  return out
}
