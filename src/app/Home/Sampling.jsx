import { useState } from 'react'
import { useLab } from '../store.js'
import { aliasOf } from './series.js'
import Reveal, { Head } from './Reveal.jsx'

const F = 5
const MIN = 2
const MAX = 30
const fa = n => n.toLocaleString('fa-IR', { maximumFractionDigits: 1 })
const at = fs => ((fs - MIN) / (MAX - MIN)) * 100
const X = t => t * 800
const Y = v => 110 - v * 82
const cos = f =>
  Array.from(
    { length: 401 },
    (_, i) => `${i ? 'L' : 'M'}${i * 2},${Y(Math.cos(2 * Math.PI * f * (i / 400))).toFixed(1)}`
  ).join('')

export default function Sampling() {
  const [fs, setFs] = useState(8)
  const fr = F - fs * Math.round(F / fs)
  const state = fs > 2 * F ? 'ok' : fs === 2 * F ? 'edge' : 'bad'
  const samples = Array.from({ length: Math.floor(fs) + 1 }, (_, n) => n / fs).filter(t => t <= 1)
  const nyquist = at(2 * F)

  const open = () => {
    const { patch, setTab } = useLab.getState()
    patch('ft', { mode: 'samp', f: F, fs })
    setTab('ft')
  }

  return (
    <section className="x-sec alt">
      <div className="x-wrap">
        <Head
          eyebrow="آزمایشگاه نمونه‌برداری"
          title="نمونه‌ی کم، بسامد دروغ می‌سازد."
          text="سینوسی ۵ هرتزی را نمونه بردار. اگر آهنگ نمونه‌برداری از دو برابر بسامد کمتر شود، موج دیگری از همان نقطه‌ها رد می‌شود."
        />
        <Reveal className="x-panel x-lab">
          <label className="x-slider">
            <span>fs نمونه‌برداری</span>
            <input type="range" min={MIN} max={MAX} step="0.5" value={fs} onChange={e => setFs(+e.target.value)} />
            <output>{fa(fs)} Hz</output>
          </label>
          <div className="x-gauge" dir="ltr" aria-hidden="true" style={{ '--n': `${nyquist}%` }}>
            <span style={{ left: `${at(fs)}%` }} />
          </div>
          <svg className="x-wave" viewBox="0 0 800 220" role="img" aria-label="سیگنال اصلی، نمونه‌ها و بازسازی">
            <path className="axis" d="M0,110H800" />
            <path className="ghost" d={cos(F)} />
            <path className={`sum ${state}`} d={cos(Math.abs(fr))} />
            {samples.map(t => (
              <circle key={t} cx={X(t)} cy={Y(Math.cos(2 * Math.PI * F * t))} r="4.5" />
            ))}
          </svg>
          <div className={`x-result ${state}`} role="status">
            <b>{state === 'ok' ? 'بازسازی درست' : state === 'edge' ? 'لبه‌ی نایکوئیست' : 'همپوشانی'}</b>
            <p>
              {state === 'ok' && 'آهنگ نمونه‌برداری از ۱۰ هرتز بیشتر است و همان ۵ هرتز دیده می‌شود.'}
              {state === 'edge' && 'درست روی دو برابر بسامد: نتیجه به فاز سیگنال بستگی دارد.'}
              {state === 'bad' && `این نمونه‌ها شبیه سینوسی ${fa(aliasOf(F, fs))} هرتزی دیده می‌شوند، نه ۵ هرتزی.`}
            </p>
            <button className="x-btn ghost" onClick={open}>
              آزمایش کامل
            </button>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
