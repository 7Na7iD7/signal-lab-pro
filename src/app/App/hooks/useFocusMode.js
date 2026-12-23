import { useEffect, useState } from 'react'

// Press F to hide explanations.
export function useFocusMode() {
  const [focus, setFocus] = useState(false)
  useEffect(() => {
    const k = e => {
      if (
        e.ctrlKey ||
        e.metaKey ||
        e.altKey ||
        !/^[fF]$/.test(e.key) ||
        /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) ||
        e.target.isContentEditable
      )
        return
      setFocus(f => !f)
    }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [])
  return [focus, setFocus]
}
