import { useEffect } from 'react'
import { useLab } from '../../store.js'
import { GUIDE } from '../../guide.js'
import { readShared } from '../../share.js'
import { IDS, SITE } from '../views.jsx'

// Keeps the active tab and the URL hash (including shared experiments) in sync.
export function useHashRoute(tab, setTab) {
  useEffect(() => {
    const read = () => {
      const h = location.hash.replace(/^#\/?/, '').split('?')[0]
      const sh = readShared()
      if (sh) useLab.setState(s => Object.fromEntries(Object.entries(sh).map(([k, v]) => [k, { ...s[k], ...v }])))
      if (IDS.has(h)) setTab(h)
    }
    read()
    window.addEventListener('hashchange', read)
    return () => window.removeEventListener('hashchange', read)
  }, [])

  useEffect(() => {
    const want = `#/${tab}`
    if (location.hash !== want) {
      if (location.hash) history.pushState(null, '', want)
      else history.replaceState(null, '', want)
    }
    window.scrollTo(0, 0)
    document.title = tab === 'home' ? `${SITE} · Signal Lab Pro` : `${GUIDE[tab].title} · ${SITE}`
  }, [tab])
}
