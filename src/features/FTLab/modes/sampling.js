import { aliasFreq } from '../../../engine/ft.js'
import { lin, sinc } from '../math.js'

export function plots({ f, fs }) {
  const fa = aliasFreq(f, fs)
  const ts = lin(0, 2, 600),
    ns = Array.from({ length: Math.floor(2 * fs) + 1 }, (_, n) => n / fs),
    im = [],
    org = []
  for (let k = -3; k <= 3; k++)
    for (const q of [f, -f]) {
      const z = q + k * fs
      if (Math.abs(z) <= 30) (k === 0 ? org : im).push(z)
    }
  return {
    key: 'samp',
    top: {
      title: 'حوزه‌ی زمان',
      xlabel: 't (s)',
      xr: [0, 2],
      yr: [-1.3, 1.3],
      layers: [
        { x: ts, y: ts.map(t => Math.cos(2 * Math.PI * f * t)), color: '--hi', label: 'سیگنال واقعی' },
        {
          x: ts,
          y: ts.map(t => Math.cos(2 * Math.PI * fa * t)),
          color: '--rose',
          lw: 1.5,
          label: `بازسازی (${fa} Hz)`
        },
        {
          x: ts,
          y: ts.map(t => ns.reduce((a, tn, n) => a + Math.cos(2 * Math.PI * f * tn) * sinc(fs * t - n), 0)),
          color: '--green',
          lw: 1.5,
          label: 'بازسازی sinc'
        },
        { x: ns, y: ns.map(t => Math.cos(2 * Math.PI * f * t)), color: '--amber', kind: 'dots', label: 'نمونه‌ها' }
      ]
    },
    bot: {
      title: 'طیف نمونه‌ها',
      xlabel: 'f (Hz)',
      xr: [-30, 30],
      yr: [-0.1, 1.3],
      layers: [
        { x: im, y: im.map(() => 1), color: '--amber', kind: 'stem', label: 'تکرارها' },
        { x: org, y: org.map(() => 1), color: '--rose', kind: 'stem', label: 'اصلی' }
      ],
      vlines: [{ x: fs / 2, label: 'fs/2' }, { x: -fs / 2 }]
    }
  }
}
export function surface({ f, fs }) {
  const fa = aliasFreq(f, fs)
  const fv = lin(0.5, 20, 40),
    sv = lin(3, 30, 28)
  return {
    sub: 'فرکانس ظاهری بر حسب f و fs؛ نقطه‌ی زرد = وضعیت فعلی',
    labels: { x: 'f', y: 'fs', z: 'f_alias' },
    items: [
      { kind: 'surf', x: fv, y: sv, z: sv.map(q => fv.map(v => aliasFreq(v, q))) },
      { kind: 'points', x: [f], y: [fs], z: [fa], color: 'amber' }
    ]
  }
}
