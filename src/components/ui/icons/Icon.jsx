import { UI_ICONS } from './general.jsx'
import { LAB_ICONS } from './labs.jsx'

const PATHS = { ...UI_ICONS, ...LAB_ICONS }
const FILLED = new Set(['play', 'pause', 'stop'])
export function Icon({ name, size = 18 }) {
  const p = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.8,
    strokeLinecap: 'round',
    strokeLinejoin: 'round'
  }
  if (!PATHS[name]) return null
  const fill = FILLED.has(name) ? { fill: 'currentColor', stroke: 'none' } : null
  return (
    <svg {...p} {...fill}>
      {PATHS[name]}
    </svg>
  )
}
