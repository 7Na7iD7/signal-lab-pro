import { useEffect, useRef, useState } from 'react'
import { createShape } from './shape/createShape.js'

export default function HeroShape({ shape }) {
  const canvas = useRef(null)
  const scene = useRef(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    scene.current = createShape(canvas.current, { reduced })
    if (!scene.current) setFailed(true)
    return () => scene.current?.dispose()
  }, [])

  useEffect(() => {
    scene.current?.setShape(shape.id)
  }, [shape])

  if (failed) return <div className="x-3d x-3d-off" />
  return <canvas ref={canvas} className="x-3d" role="img" aria-label={`شکل سه‌بعدی: ${shape.name}`} />
}
