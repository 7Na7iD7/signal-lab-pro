import { Card } from '../../components/ui.jsx'

export default function EditorPane({ gutter, count, pre, html, area, code, setCode, sync, onKey }) {
  return (
    <div className="stack">
      <Card title="ویرایشگر" sub="Python" tight>
        <div className="editor">
          <div className="gutter" ref={gutter} aria-hidden>
            {Array.from({ length: count }, (_, i) => (
              <div key={i}>{i + 1}</div>
            ))}
          </div>
          <div className="ewrap">
            <pre ref={pre} className="hl" aria-hidden dangerouslySetInnerHTML={{ __html: html }} />
            <textarea
              ref={area}
              value={code}
              spellCheck={false}
              wrap="off"
              aria-label="کد Python"
              onChange={e => setCode(e.target.value)}
              onScroll={sync}
              onKeyDown={onKey}
            />
          </div>
        </div>
      </Card>
      <Card title="راهنمای ماژول lab" className="flat">
        <div className="lt small muted" style={{ lineHeight: 1.9 }}>
          <div>
            <code>from lab import *</code> ← plot، stem، subplot، figure، title، xlabel، ylabel، legend، xlim، ylim
          </div>
          <div>
            سه‌بعدی: <code>plot3(x,y,z)</code> · <code>scatter3</code> · <code>surf(x,y,Z)</code> · <code>mesh</code>
          </div>
          <div>
            سیگنال: <code>u(t)</code> · <code>ramp</code> · <code>rect</code> · <code>tri</code>
          </div>
          <div>matplotlib هم کار می‌کند و تصویر ثابت می‌دهد</div>
        </div>
      </Card>
    </div>
  )
}
