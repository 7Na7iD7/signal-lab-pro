import { quantize } from '../../../engine/ft.js'
import { lin } from '../math.js'

export function plots({ f, fs, bits }) {
  const xv = t => Math.cos(2 * Math.PI * f * t),
    ns = Array.from({ length: Math.floor(2 * fs) + 1 }, (_, n) => n / fs),
    q = ns.map(t => quantize(xv(t), bits)),
    ts = lin(0, 2, 600)
  const zx = [],
    zy = []
  ns.forEach((t, i) => {
    zx.push(t, ns[i + 1] ?? 2)
    zy.push(q[i], q[i])
  })
  const err = ns.map((t, i) => xv(t) - q[i]),
    delta = 2 / (2 ** bits - 1)
  const sqnr =
    10 *
    Math.log10(
      ns.reduce((a, t) => a + xv(t) ** 2, 0) /
        Math.max(
          err.reduce((a, e) => a + e * e, 0),
          1e-12
        )
    )
  return {
    key: 'adc' + bits,
    sqnr,
    delta,
    top: {
      title: 'A/D و D/A: نمونه‌برداری، کوانتیزه شدن، نگهدار مرتبه‌ی صفر',
      xlabel: 't (s)',
      xr: [0, 2],
      yr: [-1.4, 1.4],
      layers: [
        { x: ts, y: ts.map(xv), color: '--hi', label: 'x(t)' },
        { x: zx, y: zy, color: '--amber', label: `خروجی D/A (${2 ** bits} سطح)` },
        { x: ns, y: q, color: '--rose', kind: 'dots', label: 'نمونه‌ی کوانتیزه' }
      ]
    },
    bot: {
      title: 'خطای کوانتیزاسیون',
      xlabel: 't (s)',
      xr: [0, 2],
      yr: [-delta * 1.3, delta * 1.3],
      layers: [{ x: ns, y: err, color: '--rose', kind: 'stem', label: 'e[n]' }],
      hlines: [
        { y: delta / 2, label: '+Δ/2' },
        { y: -delta / 2, label: '−Δ/2' }
      ]
    }
  }
}
export function surface({ f, fs, bits }) {
  const bv = Array.from({ length: 10 }, (_, i) => i + 1),
    sv = lin(6, 60, 28),
    tk = lin(0, 2, 200)
  const rms = (b, q) => {
    let e = 0
    for (const t of tk) {
      const v = Math.cos(2 * Math.PI * f * t),
        z = quantize(Math.cos(2 * Math.PI * f * (Math.floor(t * q) / q)), b)
      e += (v - z) ** 2
    }
    return Math.max(-70, 10 * Math.log10(e / tk.length + 1e-12))
  }
  return {
    sub: 'خطای RMS بازسازی (dB) بر حسب نرخ نمونه‌برداری و تعداد بیت؛ هر دو باید بالا باشند',
    labels: { x: 'fs', y: 'bits', z: 'dB' },
    items: [
      { kind: 'surf', x: sv, y: bv, z: bv.map(b => sv.map(q => rms(b, q))) },
      { kind: 'points', x: [fs], y: [bits], z: [rms(bits, fs)], color: 'amber' }
    ]
  }
}
