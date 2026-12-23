import { useEffect, useState } from 'react'

export default function CanvasTools({ boxRef, name = 'canvas' }) {
  const [full, setFull] = useState(false)

  useEffect(() => {
    const on = () => setFull(document.fullscreenElement === boxRef.current)
    document.addEventListener('fullscreenchange', on)
    return () => document.removeEventListener('fullscreenchange', on)
  }, [])

  const png = () => {
    const cv = boxRef.current && boxRef.current.querySelector('canvas')
    if (!cv) return
    const out = document.createElement('canvas')
    out.width = cv.width
    out.height = cv.height
    const x = out.getContext('2d')
    x.fillStyle = getComputedStyle(boxRef.current).getPropertyValue('--s0').trim() || '#0b1019'
    x.fillRect(0, 0, out.width, out.height)
    x.drawImage(cv, 0, 0)
    const a = document.createElement('a')
    a.href = out.toDataURL('image/png')
    a.download = `${name}.png`
    a.click()
  }

  const fs = () => {
    const el = boxRef.current
    if (document.fullscreenElement) document.exitFullscreen()
    else if (el && el.requestFullscreen) el.requestFullscreen()
  }

  return (
    <div className="ptools at-top">
      <button onClick={png}>PNG</button>
      <button onClick={fs}>{full ? '×' : '⛶'}</button>
    </div>
  )
}
