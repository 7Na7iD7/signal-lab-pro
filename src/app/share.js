import { useLab } from './store.js'

export const SLICES = ['sig', 'sys', 'conv', 'four', 'epi', 'ft', 'pz', 'blk']

export function shareUrl() {
  const s = useLab.getState()
  const o = {}
  for (const k of SLICES) o[k] = k === 'epi' ? { ...s.epi, custom: null } : s[k]
  const b = btoa(unescape(encodeURIComponent(JSON.stringify(o))))
  return `${location.origin}${location.pathname}#/${s.tab}?s=${b}`
}

export function readShared() {
  const m = location.hash.match(/\?s=([^&]+)/)
  if (!m) return null
  try {
    const o = JSON.parse(decodeURIComponent(escape(atob(m[1]))))
    return Object.fromEntries(Object.entries(o).filter(([k]) => SLICES.includes(k)))
  } catch {
    return null
  }
}
