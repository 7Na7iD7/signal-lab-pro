import { useEffect } from 'react'
import { useLab, TABS } from '../../store.js'

// Ctrl K opens the assistant; number keys switch tabs.
export function useShortcuts(setTab) {
  useEffect(() => {
    const onKey = e => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        useLab.getState().openAssistant(true)
        return
      }
      if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || e.ctrlKey || e.metaKey || e.altKey) return
      if (e.key === '0') {
        setTab('home')
        return
      }
      const t = TABS.find(x => x.key === e.key)
      if (t) setTab(t.id)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])
}
