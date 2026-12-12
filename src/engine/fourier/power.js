import { synthesize } from './lookup.js'

export function powerParseval(coefs, N) {
  const K = (coefs.length - 1) / 2
  let part = 0
  let total = 0
  for (let k = -K; k <= K; k++) {
    const c = coefs[K + k]
    const p = c.re * c.re + c.im * c.im
    total += p
    if (Math.abs(k) <= N) part += p
  }
  return { part, total, ratio: total > 0 ? part / total : 1 }
}

export function timePower(f, T, M = 4096) {
  let s = 0
  for (let i = 0; i < M; i++) {
    const v = f(((i + 0.5) * T) / M)
    s += v * v
  }
  return s / M
}

export function gibbsOvershoot(coefs, N, f, T) {
  const M = 2400
  const xs = []
  for (let i = 0; i < M; i++) xs.push((i * T) / M)
  const approx = synthesize(coefs, N, T, xs)
  const truth = xs.map(f)
  let jump = 0
  let jumpAt = -1
  for (let i = 1; i < M; i++) {
    const d = Math.abs(truth[i] - truth[i - 1])
    if (d > jump) {
      jump = d
      jumpAt = i
    }
  }
  if (jump < 0.2) return { jump: 0, overshoot: 0, percent: 0 }
  const lo = Math.min(truth[jumpAt], truth[jumpAt - 1])
  const hi = Math.max(truth[jumpAt], truth[jumpAt - 1])
  const win = Math.max(8, Math.round((0.8 * M) / Math.max(N, 1)) + 6)
  let over = 0
  for (let i = Math.max(0, jumpAt - win); i < Math.min(M, jumpAt + win); i++) {
    over = Math.max(over, approx[i] - hi, lo - approx[i])
  }
  return { jump, overshoot: over, percent: (over / jump) * 100 }
}

export const FILTERS = [
  { id: 'none', name: 'بدون فیلتر', params: [], H: () => [1, 0] },
  {
    id: 'lp',
    name: 'پایین‌گذر RC',
    params: [{ k: 'wc', label: 'فرکانس قطع ω_c', min: 2, max: 150, step: 1, def: 25 }],
    H: (w, p) => {
      const x = w / p.wc
      return [1 / (1 + x * x), -x / (1 + x * x)]
    }
  },
  {
    id: 'hp',
    name: 'بالاگذر RC',
    params: [{ k: 'wc', label: 'فرکانس قطع ω_c', min: 2, max: 150, step: 1, def: 25 }],
    H: (w, p) => {
      const x = w / p.wc
      return [(x * x) / (1 + x * x), x / (1 + x * x)]
    }
  },
  {
    id: 'bp',
    name: 'میان‌گذر مرتبه‌ی دوم',
    params: [
      { k: 'wc', label: 'فرکانس مرکزی', min: 5, max: 150, step: 1, def: 40 },
      { k: 'Q', label: 'ضریب کیفیت Q', min: 1, max: 20, step: 0.5, def: 6 }
    ],
    H: (w, p) => {
      const a = 1 - (w / p.wc) ** 2
      const b = w / p.wc / p.Q
      const den = a * a + b * b
      return [(b * b) / den, (b * a) / den]
    }
  },
  {
    id: 'ideal',
    name: 'پایین‌گذر ایده‌آل',
    params: [{ k: 'wc', label: 'فرکانس قطع ω_c', min: 2, max: 150, step: 1, def: 30 }],
    H: (w, p) => [Math.abs(w) <= p.wc ? 1 : 0, 0]
  },
  {
    id: 'delay',
    name: 'تأخیر خالص e^(−jωτ)',
    params: [{ k: 'tau', label: 'تأخیر τ', min: 0, max: 1, step: 0.01, def: 0.15 }],
    H: (w, p) => [Math.cos(w * p.tau), -Math.sin(w * p.tau)]
  },
  {
    id: 'diff',
    name: 'مشتق‌گیر jω',
    params: [],
    H: w => [0, w]
  },
  {
    id: 'int',
    name: 'انتگرال‌گیر 1/(jω)',
    params: [],
    H: w => (Math.abs(w) < 1e-9 ? [0, 0] : [0, -1 / w])
  }
]

export const filterById = id => FILTERS.find(f => f.id === id) || FILTERS[0]
