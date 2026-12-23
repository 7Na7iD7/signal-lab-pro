import { useState } from 'react'
import useClock from './useClock.js'
import { circles, trace, CY, START } from './epicycles.js'

export default function HeroDemo() {
  const [n, setN] = useState(5)
  const [play, setPlay] = useState(() => !matchMedia('(prefers-reduced-motion: reduce)').matches)
  const t = useClock(play)
  const list = circles(t, n)
  const tip = list[list.length - 1]
  return (
    <figure className="scope">
      <svg viewBox="0 0 660 280" role="img" aria-label={`ساخت موج مربعی با بردارهای چرخان تا هارمونیک ${n}`}>
        <path className="axis" d={`M0,${CY}H660M${START},0V280`} />
        {list.map(c => (
          <g key={c.k}>
            <circle cx={c.x} cy={c.y} r={c.r} />
            <line x1={c.x} y1={c.y} x2={c.x2} y2={c.y2} />
          </g>
        ))}
        <path className="link" d={`M${tip.x2},${tip.y2}L${START},${tip.y2}`} />
        <path className="wave" d={trace(t, n)} />
        <circle className="dot" cx={START} cy={tip.y2} r="5" />
      </svg>
      <div className="scope-bar">
        <button onClick={() => setPlay(p => !p)}>{play ? 'توقف' : 'پخش'}</button>
        <label>
          <span>
            بالاترین هارمونیک: <output>{n.toLocaleString('fa-IR')}</output>
          </span>
          <input type="range" min="1" max="39" step="2" value={n} onChange={e => setN(+e.target.value)} />
        </label>
      </div>
      <figcaption>
        هر دایره یک هارمونیک است. تعدادشان را زیاد کنید تا موج به مربع نزدیک شود؛ جهش کنار لبه‌ها باقی می‌ماند.
      </figcaption>
    </figure>
  )
}
