import { Card } from '../../components/ui.jsx'
import { Seg } from '../../components/ui.jsx'
import { defaults } from './defaults.jsx'
import { Field } from '../../components/ui.jsx'
import { Section } from '../../components/ui.jsx'
import { Icon } from '../../components/ui.jsx'
import { fa } from '../../engine/format.js'
import { nfa } from '../../engine/format.js'
import { Toggle } from '../../components/ui.jsx'
import ConvLabView1 from './ConvLabView1.jsx'

export default function ConvLabView2({ c, switchMode, list, set, S, dt, cur, lo, hi, plotA, yNow, plotB, plotC, terms, frame, check, activePiece, data3d, cursorIndex }) {
  return (
    <div className="lab">
      <aside className="side">
        <Card title="حالت">
          <Seg
            value={c.mode}
            onChange={switchMode}
            options={[
              { value: 'dt', label: 'گسسته  Σ' },
              { value: 'ct', label: 'پیوسته  ∫' }
            ]}
          />
        </Card>
        <Card title="مثال‌ها">
          <div className="chips">
            {list.map(p => (
              <button
                key={p.id}
                className={`chip ${!c.custom && c.preset === p.id ? 'on' : ''}`}
                onClick={() => set({ preset: p.id, params: defaults(p), custom: false })}
              >
                {p.name}
              </button>
            ))}
            <button className={`chip ${c.custom ? 'on' : ''}`} onClick={() => set({ custom: true })}>
              دلخواه
            </button>
          </div>
          {!c.custom && <p className="muted small mt">{S.preset.desc}</p>}
          {!c.custom && S.preset.params.map(p => <Field key={p.k} label={p.label} value={S.params[p.k]} min={p.min} max={p.max} step={p.step} onChange={v => set({ params: { ...c.params, [p.k]: v } })} />)}
          {c.custom && (
            <div className="mt">
              <Section>{dt ? 'x[n]' : 'x(t)'}</Section>
              <input className="inp" value={c.cx} onChange={e => set({ cx: e.target.value })} spellCheck={false} aria-label="ورودی" />
              <Section>{dt ? 'h[n]' : 'h(t)'}</Section>
              <input className="inp" value={c.ch} onChange={e => set({ ch: e.target.value })} spellCheck={false} aria-label="پاسخ ضربه" />
              {S.error && <p className="err">{S.error}</p>}
            </div>
          )}
        </Card>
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
      </aside>

      <ConvLabView1 S={S} dt={dt} c={c} plotA={plotA} lo={lo} hi={hi} yNow={yNow} plotB={plotB} plotC={plotC} terms={terms} frame={frame} check={check} activePiece={activePiece} data3d={data3d} cursorIndex={cursorIndex} />
    </div>
  )
}
