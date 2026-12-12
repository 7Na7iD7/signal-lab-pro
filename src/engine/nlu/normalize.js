import { unfa } from '../format.js'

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

export const NUM = '(-?\\d+(?:\\.\\d+)?)'

export function after(t, words, def = null) {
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

export const has = (t, ...words) => words.some(w => t.includes(w))

export const SUGGESTIONS = [
  'سینوسی با فرکانس ۵ و دامنه ۲ نشان بده',
  'پله واحد با تاخیر ۳',
  'سیستم y = 2*x(t-1) + 1 را بررسی کن',
  'کانولوشن مثال ۲ جزوه',
  'موج مربعی با ۱۵ هارمونیک',
  'موج مربعی را از فیلتر پایین‌گذر عبور بده',
  'تم روشن'
]

export const FOURIER_WAVES = [
  [['مربعی', 'square'], 'square'],
  [['قطار پالس', 'پالس'], 'pulse'],
  [['مثلثی', 'triangle'], 'triangle'],
  [['دندانه', 'saw'], 'saw'],
  [['تمام موج', 'تمام‌موج'], 'fullwave'],
  [['نیم موج', 'نیم‌موج'], 'halfwave']
]

export const BASES = [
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

export function pick(table, t) {
  for (const [words, id] of table) if (words.some(w => t.includes(w))) return id
  return null
}

export const FILTERS = [
  [['پایین گذر ایده', 'پایین‌گذر ایده'], 'ideal'],
  [['پایین گذر', 'پایین‌گذر', 'lowpass', 'low pass'], 'lp'],
  [['بالا گذر', 'بالاگذر', 'highpass', 'high pass'], 'hp'],
  [['میان گذر', 'میان‌گذر', 'bandpass'], 'bp'],
  [['مشتق'], 'diff'],
  [['انتگرال'], 'int'],
  [['تاخیر', 'تأخیر', 'delay'], 'delay']
]
