import { useEffect, useState } from 'react'

export default function useClock(running, speed = 0.18) {
  const [t, setT] = useState(0.12)
  useEffect(() => {
    if (!running) return
    let frame, last
    const tick = now => {
      if (last) setT(v => v + ((now - last) / 1000) * speed)
      last = now
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [running, speed])
  return t
}
