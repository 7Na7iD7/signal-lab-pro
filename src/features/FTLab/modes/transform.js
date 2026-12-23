import { ftSig, ftNumeric } from '../../../engine/ft.js'
import { lin } from '../math.js'

export function plots({ sig, W }) {
  const ts = lin(-4, 4, 400),
    ws = lin(-15, 15, 181),
    m = ftNumeric(t => ftSig(sig, W, t), ws).map(r => r.mag),
    mx = Math.max(...m)
  return {
    key: 'ft' + sig,
    top: {
      title: 'x(t)',
      xlabel: 't (s)',
      xr: [-4, 4],
      yr: [-0.3, 1.4],
      layers: [{ x: ts, y: ts.map(t => ftSig(sig, W, t)), color: '--hi', kind: 'area', label: 'x(t)' }]
    },
    bot: {
      title: 'طیف دامنه',
      xlabel: 'ω (rad/s)',
      ylabel: '|X(jω)|',
      xr: [-15, 15],
      yr: [-0.05 * mx, mx * 1.15],
      layers: [{ x: ws, y: m, color: '--amber', kind: 'area', label: '|X(jω)|' }],
      vlines: sig === 'rect' ? [{ x: (2 * Math.PI) / W, label: '2π/W' }, { x: (-2 * Math.PI) / W }] : []
    }
  }
}
export function surface({ sig, W }) {
  const Ws = lin(0.2, 3, 20),
    ws = lin(0, 15, 76),
    row = w => ftNumeric(t => ftSig(sig, w, t), ws, 10, 0.02).map(r => r.mag),
    cur = row(W)
  return {
    sub: 'عمق = پهنای W: هرچه سیگنال کوتاه‌تر، طیف پهن‌تر (اصل عدم قطعیت)',
    labels: { x: 'ω', y: 'W', z: '|X|' },
    items: [
      { kind: 'surf', x: ws, y: Ws, z: Ws.map(row) },
      { kind: 'line', x: ws, y: ws.map(() => W), z: cur, color: 'amber' }
    ]
  }
}
