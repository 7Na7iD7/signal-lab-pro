import { compileSignal } from '../expr.js'

export const CT_PRESETS = [
  {
    id: 'ct-1',
    name: 'مثال جزوه · e^(−at)u(t) ∗ u(t)',
    desc: 'انتگرال نمایی؛ پاسخ پله‌ی یک سیستم مرتبه‌ی اول',
    params: [{ k: 'a', label: 'a', min: 0.3, max: 3, step: 0.1, def: 1 }],
    x: p => `exp(-${p.a}*t)*u(t)`,
    h: () => 'u(t)',
    view: [-2, 8],
    closed: p => ({
      text: 't ≥ 0 :  y(t) = ∫₀ᵗ e^(−aτ) dτ = (1 − e^(−at)) / a',
      pieces: [
        { range: 't < 0', value: '0' },
        { range: 't ≥ 0', value: '(1 − e^(−at))/a' }
      ],
      piece: t => (t < 0 ? 0 : 1),
      f: t => (t < 0 ? 0 : (1 - Math.exp(-p.a * t)) / p.a)
    })
  },
  {
    id: 'ct-2',
    name: 'مثال جزوه · پالس ∗ شیب (چهار ناحیه)',
    desc: 'x(t) پالس به پهنای T و h(t)=t روی بازه‌ی [۰, ۲T]',
    params: [{ k: 'T', label: 'T', min: 0.5, max: 2.5, step: 0.25, def: 1 }],
    x: p => `u(t)-u(t-${p.T})`,
    h: p => `t*(u(t)-u(t-${2 * p.T}))`,
    view: [-1, 8],
    closed: p => {
      const T = p.T
      return {
        text: 'نواحی بر پایه‌ی لبه‌های t ، t−۲T ، T ، ۲T',
        pieces: [
          { range: 't < 0', value: '0' },
          { range: '0 ≤ t ≤ T', value: 't²/2' },
          { range: 'T ≤ t ≤ 2T', value: 'tT − T²/2' },
          { range: '2T ≤ t ≤ 3T', value: '−t²/2 + Tt + 3T²/2' },
          { range: 't > 3T', value: '0' }
        ],
        piece: t => (t < 0 ? 0 : t <= T ? 1 : t <= 2 * T ? 2 : t <= 3 * T ? 3 : 4),
        f: t => {
          if (t < 0 || t > 3 * T) return 0
          if (t <= T) return (t * t) / 2
          if (t <= 2 * T) return t * T - (T * T) / 2
          return -(t * t) / 2 + T * t + (3 * T * T) / 2
        }
      }
    }
  },
  {
    id: 'ct-3',
    name: 'پالس ∗ پالس = مثلث',
    desc: 'کانولوشن دو مستطیل مساوی، تابع مثلثی می‌دهد',
    params: [{ k: 'T', label: 'پهنا', min: 0.5, max: 3, step: 0.25, def: 1.5 }],
    x: p => `u(t)-u(t-${p.T})`,
    h: p => `u(t)-u(t-${p.T})`,
    view: [-1, 8],
    closed: p => ({
      text: 'مثلثی با قله‌ی T در t = T',
      pieces: [
        { range: '0 ≤ t ≤ T', value: 't' },
        { range: 'T ≤ t ≤ 2T', value: '2T − t' },
        { range: 'غیر این صورت', value: '0' }
      ],
      piece: t => (t < 0 || t > 2 * p.T ? 2 : t <= p.T ? 0 : 1),
      f: t => (t < 0 || t > 2 * p.T ? 0 : t <= p.T ? t : 2 * p.T - t)
    })
  },
  {
    id: 'ct-4',
    name: 'ضربه‌ها ∗ پالس (تکرار و جابه‌جایی)',
    desc: 'کانولوشن با δ همان سیگنال جابه‌جاشده است',
    params: [],
    x: () => 'delta(t) + 0.6*delta(t-2.5) - 0.4*delta(t-4)',
    h: () => 'p(t) + 0.5*p(t-1)',
    view: [-1, 8],
    closed: () => null
  },
  {
    id: 'ct-5',
    name: 'e^(−t)u(t) ∗ e^(−2t)u(t)',
    desc: 'دو نمایی وله با نرخ‌های متفاوت',
    params: [],
    x: () => 'exp(-t)*u(t)',
    h: () => 'exp(-2*t)*u(t)',
    view: [-1, 8],
    closed: () => ({
      text: 'y(t) = e^(−t) − e^(−2t)   برای t ≥ 0',
      pieces: [
        { range: 't < 0', value: '0' },
        { range: 't ≥ 0', value: 'e^(−t) − e^(−2t)' }
      ],
      piece: t => (t < 0 ? 0 : 1),
      f: t => (t < 0 ? 0 : Math.exp(-t) - Math.exp(-2 * t))
    })
  }
]

export function ctSignalFrom(src) {
  const c = compileSignal(src, 'ct', {}, [])
  return { f: c.make({}), impulses: c.impulses({}) }
}
