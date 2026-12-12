import { rectDT } from './discrete.js'

export const DT_PRESETS = [
  {
    id: 'notes-1',
    name: 'مثال جزوه ۱ · x = ۰٫۵δ[n] + ۲δ[n−۱]',
    desc: 'ورودی دو ضربه و پاسخ ضربه‌ی سه نمونه‌ی یک؛ روش جمع پاسخ‌های جابه‌جاشده',
    params: [],
    x: () => n => (n === 0 ? 0.5 : n === 1 ? 2 : 0),
    h: () => n => (n >= 0 && n <= 2 ? 1 : 0),
    view: [-3, 8],
    closed: () => ({
      text: 'y[n] = 0.5h[n] + 2h[n−1]',
      pieces: [],
      f: n => [0.5, 2.5, 2.5, 2][n] ?? 0
    })
  },
  {
    id: 'notes-2',
    name: 'مثال جزوه ۲ · αⁿu[n] ∗ u[n]',
    desc: 'ورودی نمایی وله و پاسخ ضربه‌ی پله؛ جمع سری هندسی',
    params: [{ k: 'a', label: 'α', min: 0.2, max: 1.4, step: 0.05, def: 0.8 }],
    x: p => n => (n >= 0 ? Math.pow(p.a, n) : 0),
    h: () => n => (n >= 0 ? 1 : 0),
    view: [-3, 14],
    closed: p => ({
      text: 'n ≥ 0 :  y[n] = Σₖ₌₀ⁿ αᵏ = (1 − αⁿ⁺¹)/(1 − α)',
      pieces: [
        { range: 'n < 0', value: '0' },
        { range: 'n ≥ 0', value: '(1 − αⁿ⁺¹)/(1 − α)' }
      ],
      piece: n => (n < 0 ? 0 : 1),
      f: n => (n < 0 ? 0 : Math.abs(1 - p.a) < 1e-12 ? n + 1 : (1 - Math.pow(p.a, n + 1)) / (1 - p.a))
    })
  },
  {
    id: 'notes-3',
    name: 'مثال جزوه ۳ · مستطیل ∗ نمایی محدود',
    desc: 'پنج ناحیه‌ی هم‌پوشانی؛ x[n]=1 برای ۰≤n≤۴ و h[n]=αⁿ برای ۰≤n≤۶',
    params: [{ k: 'a', label: 'α', min: 0.5, max: 1.6, step: 0.05, def: 1.2 }],
    x: () => rectDT(0, 4),
    h: p => n => (n >= 0 && n <= 6 ? Math.pow(p.a, n) : 0),
    view: [-3, 14],
    closed: p => {
      const a = p.a
      const g = Math.abs(a - 1) < 1e-12
      const geo = (m, M) => {
        let s = 0
        for (let i = m; i <= M; i++) s += Math.pow(a, i)
        return s
      }
      return {
        text: 'چهار ناحیه‌ی غیرصفر بر پایه‌ی فصل مشترک x[k] و h[n−k]',
        pieces: [
          { range: 'n < 0', value: '0' },
          { range: '0 ≤ n ≤ 4', value: '(αⁿ⁺¹ − 1)/(α − 1)' },
          { range: '4 < n ≤ 6', value: 'αⁿ⁻⁴(α⁵ − 1)/(α − 1)' },
          { range: '6 < n ≤ 10', value: '(α⁷ − αⁿ⁻⁴)/(α − 1)' },
          { range: 'n > 10', value: '0' }
        ],
        piece: n => (n < 0 ? 0 : n <= 4 ? 1 : n <= 6 ? 2 : n <= 10 ? 3 : 4),
        f: n => {
          if (n < 0 || n > 10) return 0
          if (g) return Math.min(4, n) - Math.max(0, n - 6) + 1
          if (n <= 4) return (Math.pow(a, n + 1) - 1) / (a - 1)
          if (n <= 6) return (Math.pow(a, n - 4) * (Math.pow(a, 5) - 1)) / (a - 1)
          return geo(n - 4, 6)
        }
      }
    }
  },
  {
    id: 'moving',
    name: 'میانگین‌گیر متحرک ∗ سیگنال نوفه‌دار',
    desc: 'فیلتر پایین‌گذر ساده: h[n] پنج نمونه‌ی ۰٫۲',
    params: [{ k: 'a', label: 'دامنه‌ی نوفه', min: 0, max: 1.5, step: 0.1, def: 0.6 }],
    x: p => n => (n >= 0 && n <= 24 ? (n < 12 ? 1 : 0) + p.a * Math.sin(5.3 * n * n * 0.17 + n) : 0),
    h: () => n => (n >= 0 && n <= 4 ? 0.2 : 0),
    view: [-2, 32],
    closed: () => null
  }
]
