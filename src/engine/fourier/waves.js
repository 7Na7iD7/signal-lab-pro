export const TAU = Math.PI * 2

export const mod = (a, b) => ((a % b) + b) % b

export const WAVES = [
  {
    id: 'square',
    name: 'موج مربعی',
    params: [],
    fixedT: false,
    f: (t, T) => (mod(t, T) < T / 2 ? 1 : -1),
    exact: (k, T, p) => (k === 0 ? [0, 0] : k % 2 === 0 ? [0, 0] : [0, -2 / (Math.PI * k)])
  },
  {
    id: 'pulse',
    name: 'قطار پالس',
    params: [{ k: 'd', label: 'چرخه‌ی کار d', min: 0.05, max: 0.95, step: 0.05, def: 0.25 }],
    f: (t, T, p) => {
      const m = mod(t + T / 2, T) - T / 2
      return Math.abs(m) < (p.d * T) / 2 ? 1 : 0
    },
    exact: (k, T, p) => (k === 0 ? [p.d, 0] : [Math.sin(Math.PI * k * p.d) / (Math.PI * k), 0])
  },
  {
    id: 'triangle',
    name: 'موج مثلثی',
    params: [],
    f: (t, T) => {
      const m = mod(t + T / 2, T) - T / 2
      return 1 - (4 * Math.abs(m)) / T
    },
    exact: null
  },
  {
    id: 'saw',
    name: 'دندانه‌اره‌ای',
    params: [],
    f: (t, T) => (2 * mod(t + T / 2, T)) / T - 1,
    exact: null
  },
  {
    id: 'fullwave',
    name: 'یکسوشده‌ی تمام‌موج',
    params: [],
    f: (t, T) => Math.abs(Math.sin((Math.PI * t) / T)),
    exact: null
  },
  {
    id: 'halfwave',
    name: 'یکسوشده‌ی نیم‌موج',
    params: [],
    f: (t, T) => Math.max(0, Math.sin((TAU * t) / T)),
    exact: null
  },
  {
    id: 'notes1',
    name: 'مثال جزوه · ۱ + ½cos۲πt + cos۴πt + ⅔cos۶πt',
    params: [],
    fixedT: 1,
    f: t => 1 + 0.5 * Math.cos(TAU * t) + Math.cos(2 * TAU * t) + (2 / 3) * Math.cos(3 * TAU * t),
    exact: k => {
      const a = Math.abs(k)
      if (a === 0) return [1, 0]
      if (a === 1) return [0.25, 0]
      if (a === 2) return [0.5, 0]
      if (a === 3) return [1 / 3, 0]
      return [0, 0]
    }
  },
  {
    id: 'notes2',
    name: 'تمرین جزوه · ω₀ = ۴π',
    params: [],
    fixedT: 0.5,
    f: t =>
      0.5 +
      (1 / 8) * Math.sin(4 * Math.PI * t) +
      (1 / 4) * Math.cos(8 * Math.PI * t) +
      (1 / 5) * Math.sin(12 * Math.PI * t) +
      0.5 * Math.cos(8 * Math.PI * t + Math.PI / 2),
    exact: k => {
      switch (k) {
        case 0:
          return [0.5, 0]
        case 1:
          return [0, -1 / 16]
        case -1:
          return [0, 1 / 16]
        case 2:
          return [1 / 8, 1 / 4]
        case -2:
          return [1 / 8, -1 / 4]
        case 3:
          return [0, -1 / 10]
        case -3:
          return [0, 1 / 10]
        default:
          return [0, 0]
      }
    }
  },
  {
    id: 'custom',
    name: 'عبارت دلخواه (یک دوره)',
    params: [],
    custom: true,
    f: () => 0,
    exact: null
  }
]
