import { nfa } from '../../engine/format.js'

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
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={e => onChange(parseFloat(e.target.value))}
      />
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
        <button
          key={o.value}
          className={`chip ${mono ? 'mono' : ''} ${value === o.value ? 'on' : ''}`}
          onClick={() => onChange(o.value)}
        >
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
