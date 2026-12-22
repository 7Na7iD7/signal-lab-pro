export const CX = 130
export const CY = 140
export const START = 280
const AMP = 70

const odd = n => Array.from({ length: (n + 1) / 2 }, (_, i) => 2 * i + 1)

export function circles(t, n) {
  let x = CX
  let y = CY
  return odd(n).map(k => {
    const r = (4 * AMP) / (Math.PI * k)
    const a = 2 * Math.PI * k * t
    const c = { k, x, y, r, x2: x + r * Math.cos(a), y2: y - r * Math.sin(a) }
    x = c.x2
    y = c.y2
    return c
  })
}

export function trace(t, n) {
  const ks = odd(n)
  return Array.from({ length: 361 }, (_, i) => {
    const p = 2 * Math.PI * (t - i / 200)
    const v = ks.reduce((s, k) => s + Math.sin(k * p) / k, 0)
    return `${i ? 'L' : 'M'}${START + i},${(CY - (4 * AMP * v) / Math.PI).toFixed(1)}`
  }).join('')
}
