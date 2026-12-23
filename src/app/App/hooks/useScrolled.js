import { useEffect, useState } from 'react'

// True once the page is scrolled, so the top bar turns solid.
export function useScrolled() {
  const [solid, setSolid] = useState(false)
  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  return solid
}
