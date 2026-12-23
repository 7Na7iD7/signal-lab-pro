import { ftSig, ftNumeric, ltiOut } from '../../../engine/ft.js'
import { lin } from '../math.js'

export function plots({ sig, W, tau }) {
  const x = t => ftSig(sig, W, t),
    ts = lin(-4, 8, 480),
    ws = lin(0, 15, 121),
    X = ftNumeric(x, ws).map(r => r.mag),
    Hm = ws.map(w => 1 / Math.hypot(1, w * tau)),
    mx = Math.max(...X)
  return {
    key: 'lti' + sig,
    top: {
      title: 'y(t) = x(t) ∗ h(t)',
      xlabel: 't (s)',
      xr: [-2, 6],
      yr: [-0.2, 1.5],
      layers: [
        { x: ts, y: ts.map(x), color: '--hi', label: 'x(t)' },
        { x: ts, y: ltiOut(x, tau, ts), color: '--amber', kind: 'area', label: 'y(t)' }
      ]
    },
    bot: {
      title: '|Y(jω)| = |X(jω)|·|H(jω)|',
      xlabel: 'ω (rad/s)',
      xr: [0, 15],
      yr: [-0.05 * mx, mx * 1.15],
      layers: [
        { x: ws, y: X, color: '--hi', label: '|X|' },
        { x: ws, y: Hm.map(v => v * mx), color: '--rose', lw: 1.5, label: '|H| (مقیاس‌شده)' },
        { x: ws, y: X.map((v, i) => v * Hm[i]), color: '--amber', kind: 'area', label: '|Y|' }
      ]
    }
  }
}
export function surface({ sig, W, tau }) {
  const ws = lin(0, 15, 76),
    X = ftNumeric(t => ftSig(sig, W, t), ws, 10, 0.02).map(r => r.mag),
    taus = lin(0.1, 2, 20),
    row = tt => X.map((v, i) => v / Math.hypot(1, ws[i] * tt))
  return {
    sub: 'عمق = τ: |Y| = |X|·|H|؛ τ بزرگ‌تر یعنی فیلتر پایین‌گذر تنگ‌تر',
    labels: { x: 'ω', y: 'τ', z: '|Y|' },
    items: [
      { kind: 'surf', x: ws, y: taus, z: taus.map(row) },
      { kind: 'line', x: ws, y: ws.map(() => tau), z: row(tau), color: 'amber' }
    ]
  }
}
