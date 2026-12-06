import { nfa } from '../engine/format.js'

export function Card({ title, sub, children, tight, className = '', right }) {
  return (
    <section className={`card ${className}`}>
      {(title || sub || right) && (
        <header className="ch">
          {title && <h3>{title}</h3>}
          {right}
          {sub && <span className="sub">{sub}</span>}
        </header>
      )}
      <div className={`cb ${tight ? 'tight' : ''}`}>{children}</div>
    </section>
  )
}

export function Section({ children }) {
  return <p className="sec">{children}</p>
}

export function Field({ label, value, min, max, step = 1, onChange, fmt }) {
  const show = fmt ? fmt(value) : nfa(value, 2)
  return (
    <label className="fld">
      <span>{label}</span>
      <output>{show}</output>
      <input type="range" min={min} max={max} step={step} value={value} onChange={e => onChange(parseFloat(e.target.value))} />
    </label>
  )
}

export function Seg({ value, options, onChange }) {
  return (
    <div className="seg" role="tablist">
      {options.map(o => (
        <button key={o.value} className={value === o.value ? 'on' : ''} onClick={() => onChange(o.value)}>
          {o.label}
        </button>
      ))}
    </div>
  )
}

export function Chips({ value, options, onChange, mono }) {
  return (
    <div className="chips">
      {options.map(o => (
        <button key={o.value} className={`chip ${mono ? 'mono' : ''} ${value === o.value ? 'on' : ''}`} onClick={() => onChange(o.value)}>
          {o.label}
        </button>
      ))}
    </div>
  )
}

export function Toggle({ checked, onChange, children }) {
  return (
    <label className="tg">
      <input type="checkbox" checked={checked} onChange={e => onChange(e.target.checked)} />
      <span>{children}</span>
    </label>
  )
}

export function Badge({ ok, children }) {
  return <span className={`badge ${ok ? 'ok' : 'no'}`}>{children}</span>
}

export function Metric({ label, children, mono }) {
  return (
    <div className="metric">
      <small>{label}</small>
      <b className={mono ? 'lt' : ''}>{children}</b>
    </div>
  )
}

export function Icon({ name, size = 18 }) {
  const p = { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round' }
  switch (name) {
    case 'sun':
      return (
        <svg {...p}>
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
        </svg>
      )
    case 'moon':
      return (
        <svg {...p}>
          <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" />
        </svg>
      )
    case 'search':
      return (
        <svg {...p}>
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
      )
    case 'play':
      return (
        <svg {...p} fill="currentColor" stroke="none">
          <path d="M7 4.5v15l13-7.5z" />
        </svg>
      )
    case 'pause':
      return (
        <svg {...p} fill="currentColor" stroke="none">
          <rect x="6" y="4.5" width="4.2" height="15" rx="1" />
          <rect x="13.8" y="4.5" width="4.2" height="15" rx="1" />
        </svg>
      )
    case 'fullscreen':
      return (
        <svg {...p}>
          <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
        </svg>
      )
    case 'speaker':
      return (
        <svg {...p}>
          <path d="M4 9v6h4l5 4V5L8 9z" />
          <path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" />
        </svg>
      )
    case 'stop':
      return (
        <svg {...p} fill="currentColor" stroke="none">
          <rect x="6" y="6" width="12" height="12" rx="1.5" />
        </svg>
      )
    case 'trash':
      return (
        <svg {...p}>
          <path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" />
        </svg>
      )
    case 'signals':
      return (
        <svg {...p}>
          <path d="M2 12c2-8 4-8 6 0s4 8 6 0 3-4 4-3" />
          <path d="M2 12h20" opacity=".4" />
        </svg>
      )
    case 'systems':
      return (
        <svg {...p}>
          <path d="M2 12h5M17 12h5" />
          <rect x="7" y="7" width="10" height="10" rx="2" />
          <path d="m19 10 3 2-3 2" />
        </svg>
      )
    case 'conv':
      return (
        <svg {...p}>
          <path d="M3 18V9h6v9M9 18V6h6v12M15 18v-7h6v7" />
        </svg>
      )
    case 'fourier':
      return (
        <svg {...p}>
          <path d="M2 14c2-6 4-6 6 0M8 14c1-3 2-3 3 0M11 14c1-8 3-8 4 0s2 4 3 0 2-3 4-3" />
        </svg>
      )
    case 'epi':
      return (
        <svg {...p}>
          <circle cx="9" cy="12" r="6" />
          <circle cx="17" cy="9" r="3" />
          <path d="M9 12l8-3" />
        </svg>
      )
    case 'code':
      return (
        <svg {...p}>
          <path d="m8 7-5 5 5 5M16 7l5 5-5 5M14 4l-4 16" />
        </svg>
      )
    case 'help':
      return (
        <svg {...p}>
          <circle cx="12" cy="12" r="9" />
          <path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 .9-1 1.7M12 17h.01" />
        </svg>
      )
    case 'close':
      return (
        <svg {...p}>
          <path d="M6 6l12 12M18 6 6 18" />
        </svg>
      )
    case 'home':
      return (
        <svg {...p}>
          <path d="M3 11.5 12 4l9 7.5M5.5 10v10h13V10" />
        </svg>
      )
    case 'pen':
      return (
        <svg {...p}>
          <path d="M4 20l4-1 11-11-3-3L5 16z" />
        </svg>
      )
    default:
      return null
  }
}
