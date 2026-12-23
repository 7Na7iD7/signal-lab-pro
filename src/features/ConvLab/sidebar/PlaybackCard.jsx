import { Card, Field, Toggle, Icon } from '../../../components/ui.jsx'
import { fa, nfa } from '../../../engine/format.js'

export default function PlaybackCard({ c, set, dt, cur, lo, hi }) {
  return (
    <Card title="کنترل">
      <div className="row">
        <button className="btn primary" onClick={() => set({ playing: !c.playing })}>
          <Icon name={c.playing ? 'pause' : 'play'} size={14} />
          {c.playing ? 'توقف' : 'پخش'}
        </button>
        <span className="kbd">Space</span>
      </div>
      <Field
        label={dt ? 'n (لحظه‌ی خروجی)' : 't (لحظه‌ی خروجی)'}
        value={cur}
        min={dt ? lo : lo}
        max={hi}
        step={dt ? 1 : 0.05}
        onChange={v => set(dt ? { n: v, playing: false } : { t: v, playing: false })}
        fmt={v => (dt ? fa(v) : nfa(v, 2))}
      />
      <Field label="سرعت پخش" value={c.speed} min={0.25} max={3} step={0.25} onChange={speed => set({ speed })} />
      <Toggle checked={c.show3d} onChange={show3d => set({ show3d })}>
        نمایش سه‌بعدی
      </Toggle>
    </Card>
  )
}
