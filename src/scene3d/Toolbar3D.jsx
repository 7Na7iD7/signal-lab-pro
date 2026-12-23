import { useEffect, useState } from 'react'

const VIEWS = [
  ['iso', 'ایزو'],
  ['top', 'بالا'],
  ['front', 'جلو'],
  ['side', 'کنار']
]

const MODES = {
  tour: ['پرواز', 'دوربین سینمایی با غبار ذره‌ای', (s, v) => s.setTour(v)],
  spin: ['چرخش', 'چرخش خودکار', (s, v) => s.setAutoRotate(v)],
  grid: ['شبکه', 'کف شبکه‌ای', (s, v) => s.toggleGrid(v)],
  wire: ['سیمی', 'نمایش سیمی سطح‌ها', (s, v) => s.setWireframe(v)],
  glow: ['درخشش', 'Bloom', (s, v) => s.setBloom(v)],
  shd: ['سایه', 'سایه‌ی نرم روی کف', (s, v) => s.setShadows(v)],
  dust: ['ذرات', 'غبار ذره‌ای', (s, v) => s.setDust(v)],
  ana: ['سه‌بعدی واقعی', 'سرخ‌آبی؛ با عینک آنا‌گلیف', (s, v) => s.setAnaglyph(v)]
}

export default function Toolbar3D({ stage }) {
  const [on, setOn] = useState({ glow: true })
  const [full, setFull] = useState(false)
  const [clip, setClip] = useState(12)
  const [fov, setFov] = useState(40)
  const st = () => stage.current

  useEffect(() => {
    const f = () => setFull(!!document.fullscreenElement)
    document.addEventListener('fullscreenchange', f)
    return () => document.removeEventListener('fullscreenchange', f)
  }, [])

  const flip = k => {
    if (!st()) return
    const v = !on[k],
      next = { ...on, [k]: v }
    if (v && k === 'glow' && on.ana) {
      st().setAnaglyph(false)
      next.ana = false
    }
    if (v && k === 'ana' && on.glow) {
      st().setBloom(false)
      next.glow = false
    }
    MODES[k][2](st(), v)
    setOn(next)
  }
  const shot = () => {
    if (!st()) return
    const a = document.createElement('a')
    a.href = st().snapshot()
    a.download = 'signal-lab-3d.png'
    a.click()
  }
  const toggleFull = e => {
    const box = e.currentTarget.closest('.scene')
    if (document.fullscreenElement) document.exitFullscreen()
    else if (box && box.requestFullscreen) box.requestFullscreen()
  }
  const reset = () => {
    if (!st()) return
    st().reset()
    setClip(12)
    st().setClip(null)
    setFov(40)
    st().setFov(40)
  }

  return (
    <>
      <div className="tools" role="toolbar" aria-label="ابزار سه‌بعدی">
        {VIEWS.map(([id, label]) => (
          <button key={id} className="btn sm" onClick={() => st() && st().setView(id)} title="تغییر زاویه‌ی دید">
            {label}
          </button>
        ))}
        <i className="sep" />
        {Object.entries(MODES).map(([k, [label, title]]) => (
          <button
            key={k}
            className={`btn sm ${on[k] ? 'on' : ''}`}
            title={title}
            aria-pressed={!!on[k]}
            onClick={() => flip(k)}
          >
            {label}
          </button>
        ))}
        <i className="sep" />
        <button className="btn sm" onClick={reset} title="بازگشت به حالت اول">
          ریست
        </button>
        <button className="btn sm" onClick={shot} title="ذخیره‌ی PNG">
          عکس
        </button>
        <button className="btn sm" onClick={toggleFull}>
          {full ? 'خروج' : 'تمام‌صفحه'}
        </button>
      </div>
      <div className="tools2">
        <label>
          برش
          <input
            type="range"
            min="-12"
            max="12"
            step="0.1"
            value={clip}
            onChange={e => {
              const v = +e.target.value
              setClip(v)
              st() && st().setClip(v >= 12 ? null : v)
            }}
          />
        </label>
        <label>
          دید
          <input
            type="range"
            min="20"
            max="90"
            step="1"
            value={fov}
            onChange={e => {
              const v = +e.target.value
              setFov(v)
              st() && st().setFov(v)
            }}
          />
        </label>
      </div>
    </>
  )
}
