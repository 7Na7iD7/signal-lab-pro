import { Field } from '../../../components/ui.jsx'
import { CUSTOM_PRESETS } from '../../../engine/signals.js'

export default function CustomFields({ sig, set, dt, signal }) {
  return (
    <>
      <input
        className={`inp ${signal.error ? 'bad' : ''}`}
        value={sig.src}
        onChange={e => set({ src: e.target.value })}
        spellCheck={false}
        aria-label="عبارت سیگنال"
      />
      {signal.error && <p className="err">{signal.error}</p>}
      <div className="chips mt">
        {CUSTOM_PRESETS.filter(p =>
          dt ? p.src.includes('n)') && !p.src.includes('delta(t') : !p.src.includes('2*n')
        ).map(p => (
          <button key={p.src} className="chip mono" onClick={() => set({ src: p.src })}>
            {p.src.length > 28 ? p.src.slice(0, 26) + '…' : p.src}
          </button>
        ))}
      </div>
      <p className="muted small mt">
        از u()، p()، r()، delta()، sin، cos، exp، abs و … استفاده کن. متغیر {dt ? 'n' : 't'}. ضرب ضمنی (مثل 2t) هم کار
        می‌کند.
      </p>
      <Field label="ضریب دامنه A" value={sig.A} min={-3} max={3} step={0.25} onChange={A => set({ A })} />
    </>
  )
}
