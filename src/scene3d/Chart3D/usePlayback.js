import { useEffect, useState } from 'react'

// Play / pause / scrub state for the line reveal animation.
export function usePlayback({ anim, live, stage }) {
  const [playing, setPlaying] = useState(false)
  const [prog, setProg] = useState(1)
  const togglePlay = () => {
    const a = anim.current
    a.playing = !a.playing
    if (a.playing && a.p >= 1) a.p = 0
    setPlaying(a.playing)
  }

  const scrub = v => {
    const a = anim.current
    a.playing = false
    a.p = v
    setPlaying(false)
    setProg(v)
    live.current.reveal && live.current.reveal(v)
    stage.current && stage.current.invalidate()
  }

  useEffect(() => {
    if (!playing) return
    const id = setInterval(() => setProg(anim.current.p > 1 ? 1 : anim.current.p), 120)
    return () => clearInterval(id)
  }, [playing])
  return { playing, prog, togglePlay, scrub }
}
