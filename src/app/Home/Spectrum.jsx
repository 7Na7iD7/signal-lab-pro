import { useEffect, useRef, useState } from 'react'
import { createSpectrum } from './spectrum3d.js'

export default function Spectrum({ series }) {
  const canvas = useRef(null)
  const scene = useRef(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    scene.current = createSpectrum(canvas.current, { reduced })
    if (!scene.current) setFailed(true)
    return () => scene.current?.dispose()
  }, [])

  useEffect(() => {
    scene.current?.setSeries(series)
  }, [series])

  if (failed) return <div className="x-3d x-3d-off" />
  return <canvas ref={canvas} className="x-3d" role="img" aria-label={`طیف سه‌بعدی موج ${series.name}: مجموع هارمونیک‌ها در جلو و تک‌تک هارمونیک‌ها پشت سر آن`} />
}
