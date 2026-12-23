import { Card, Field, Icon } from '../../../components/ui.jsx'
import * as audio from '../../../engine/audio.js'
import { fa } from '../../../engine/format.js'

export default function AudioCard({ f, set, out }) {
  return (
    <Card title="شنیدن موج">
      <Field
        label="فرکانس پایه"
        value={f.f0}
        min={80}
        max={880}
        step={1}
        onChange={f0 => set({ f0 })}
        fmt={v => `${fa(v)} Hz`}
      />
      <div className="row">
        <button
          className={`btn ${f.audio === 'input' ? 'primary' : ''}`}
          disabled={!audio.audioSupported()}
          onClick={() => set({ audio: f.audio === 'input' ? 'off' : 'input' })}
        >
          <Icon name="speaker" size={15} />
          ورودی
        </button>
        {out && (
          <button
            className={`btn ${f.audio === 'output' ? 'warn' : ''}`}
            onClick={() => set({ audio: f.audio === 'output' ? 'off' : 'output' })}
          >
            <Icon name="speaker" size={15} />
            خروجی
          </button>
        )}
        {f.audio !== 'off' && (
          <button className="btn" onClick={() => set({ audio: 'off' })}>
            <Icon name="stop" size={14} />
          </button>
        )}
      </div>
      <p className="muted small mt">صدا با همین N هارمونیک ساخته می‌شود؛ N را عوض کن و رنگ صدا را بشنو.</p>
    </Card>
  )
}
