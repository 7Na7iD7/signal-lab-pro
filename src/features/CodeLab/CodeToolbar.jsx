import { Icon } from '../../components/ui.jsx'
import { EXAMPLES } from '../../engine/examples.js'

export default function CodeToolbar({ busy, stop, run, setCode, phase, status, result, hasNumpy }) {
  return (
    <div className="codebar">
      <button className="btn primary" onClick={busy ? stop : run}>
        <Icon name={busy ? 'stop' : 'play'} size={14} />
        {busy ? 'توقف' : 'اجرا'}
        <span className="rk">Ctrl ↵</span>
      </button>
      <select
        className="inp sel"
        aria-label="مثال‌ها"
        value=""
        onChange={e => {
          const ex = EXAMPLES.find(q => q.id === e.target.value)
          if (ex) setCode(ex.code)
        }}
      >
        <option value="">مثال‌ها…</option>
        {EXAMPLES.map(q => (
          <option key={q.id} value={q.id}>
            {q.name}
          </option>
        ))}
      </select>
      <span className="muted small">
        {phase === 'loading'
          ? status
          : phase === 'running'
            ? 'در حال اجرا…'
            : result
              ? `اجرا شد در ${result.ms} میلی‌ثانیه`
              : 'Python 3 · numpy · scipy · matplotlib'}
      </span>
      {hasNumpy === false && <span className="badge no">numpy بارگذاری نشد</span>}
    </div>
  )
}
