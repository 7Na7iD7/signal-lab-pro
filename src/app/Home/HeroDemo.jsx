import { useState } from 'react'

const W = 600
const H = 240
const path = f => Array.from({ length: 301 }, (_, i) => `${i ? 'L' : 'M'}${i * 2},${(H / 2 - 85 * f(i / 150)).toFixed(1)}`).join('')
const square = t => (Math.sin(2 * Math.PI * t) >= 0 ? 1 : -1)
const series = n => t => {
  let sum = 0
  for (let k = 1; k <= n; k += 2) sum += Math.sin(2 * Math.PI * k * t) / k
  return (4 / Math.PI) * sum
}

export default function HeroDemo() {
  const [n, setN] = useState(5)
  return (
    <figure className="demo">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`تقریب موج مربعی تا هارمونیک ${n}`}>
        <path className="axis" d={`M0,${H / 2}H${W}`} />
        <path className="ref" d={path(square)} />
        <path className="sum" d={path(series(n))} />
      </svg>
      <label>
        <span>بالاترین هارمونیک: <output>{n.toLocaleString('fa-IR')}</output></span>
        <input type="range" min="1" max="39" step="2" value={n} onChange={e => setN(+e.target.value)} />
      </label>
      <figcaption>هرچه هارمونیک‌ها بیشتر شوند، موج به مربع نزدیک‌تر می‌شود، اما جهش کنار لبه‌ها باقی می‌ماند.</figcaption>
    </figure>
  )
}
