import { useEffect, useState } from 'react'

const VIEWS = [
  { id: 'iso', label: 'ایزو' },
  { id: 'top', label: 'بالا' },
  { id: 'front', label: 'جلو' },
  { id: 'side', label: 'کنار' }
]

export default function Toolbar3D({ stage }) {
  const [spin, setSpin] = useState(false)
  const [full, setFull] = useState(false)

  useEffect(() => {
    const on = () => setFull(!!document.fullscreenElement)
    document.addEventListener('fullscreenchange', on)
    return () => document.removeEventListener('fullscreenchange', on)
  }, [])

  const st = () => stage.current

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

  return (
    <div className="tools">
      {VIEWS.map(v => (
        <button key={v.id} className="btn sm" onClick={() => st() && st().setView(v.id)} title="تغییر زاویه‌ی دید">
          {v.label}
        </button>
      ))}
      <button
        className={`btn sm ${spin ? 'on' : ''}`}
        onClick={() => {
          if (!st()) return
          const v = !st().controls.autoRotate
          st().setAutoRotate(v)
          setSpin(v)
        }}
      >
        چرخش
      </button>
      <button className="btn sm" onClick={shot} title="ذخیره‌ی تصویر PNG">
        عکس
      </button>
      <button className="btn sm" onClick={toggleFull}>
        {full ? 'خروج' : 'تمام‌صفحه'}
      </button>
    </div>
  )
}
