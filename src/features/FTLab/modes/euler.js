import { eulerSetup, numericCoef, helices } from '../../../engine/eulerseries.js'
import { lin } from '../math.js'

export function plots({ esrc, dc, terms, duty }) {
  const { co, ks, xv, K } = eulerSetup(esrc, dc, terms, duty),
    ts = lin(-1, 1, 400)
  return {
    key: 'eul',
    top: {
      title: 'x(t) ، دوره‌ی تناوب T = 1',
      xlabel: 't',
      xr: [-1, 1],
      layers: [{ x: ts, y: ts.map(xv), color: '--hi', kind: 'area', label: 'x(t)' }]
    },
    bot: {
      title: 'اندازه‌ی ضرایب |a_k|',
      xlabel: 'k',
      xr: [-K - 1, K + 1],
      layers: [
        {
          x: ks,
          y: ks.map(k => Math.hypot(co.get(k).re, co.get(k).im)),
          color: '--amber',
          kind: 'stem',
          label: '|a_k|'
        }
      ]
    }
  }
}
export function surface({ esrc, dc, terms, duty }) {
  const E = eulerSetup(esrc, dc, terms, duty),
    ts = lin(-1, 1, 240),
    hs = helices(E.co, ts),
    cols = ['hi', 'rose', 'green', 'violet']
  const items = hs.map((h, i) => ({ kind: 'line', x: ts, y: h.re, z: h.im, color: cols[i % 4] }))
  items.push({
    kind: 'line',
    x: ts,
    y: ts.map((_, i) => hs.reduce((a, h) => a + h.re[i], 0)),
    z: ts.map(() => 0),
    color: 'amber'
  })
  return {
    sub: 'هر جمله a_k·e^{jkω₀t} یک مارپیچ در فضای (t, Re, Im) است؛ مجموع همه‌ی مارپیچ‌ها (زرد) در صفحه‌ی Im=0 می‌افتد و همان x(t) است',
    labels: { x: 't', y: 'Re', z: 'Im' },
    items
  }
}
// Cross-checks the closed-form coefficients against a numeric integral.
export function check({ esrc, dc, terms, duty }) {
  const E = eulerSetup(esrc, dc, terms, duty),
    N = esrc === 'cos' ? 2000 : 20000
  let err = 0
  for (let k = -E.K; k <= E.K; k++) {
    const n = numericCoef(E.xv, k, N),
      e = E.co.get(k) || { re: 0, im: 0 }
    err = Math.max(err, Math.hypot(n.re - e.re, n.im - e.im))
  }
  return { ...E, err }
}
