import { useEffect } from 'react'

export function useThemeAttribute(theme) {
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    const m = document.querySelector('meta[name="theme-color"]')
    if (m) m.setAttribute('content', theme === 'dark' ? '#07090c' : '#f2f4f5')
  }, [theme])
}
