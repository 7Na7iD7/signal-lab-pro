import { Icon } from '../../components/ui.jsx'
import { EXAMPLES } from '../../engine/examples.js'
import { Card } from '../../components/ui.jsx'
import { Figure } from './storage.jsx'

export default function CodeLabView1({ busy, stop, run, setCode, phase, status, result, hasNumpy, gutter, count, pre, html, area, code, sync, onKey, fail, lines }) {
  return (
    <div className="codelab">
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
        <span className="muted small">{phase === 'loading' ? status : phase === 'running' ? 'در حال اجرا…' : result ? `اجرا شد در ${result.ms} میلی‌ثانیه` : 'Python 3 · numpy · scipy · matplotlib'}</span>
        {hasNumpy === false && <span className="badge no">numpy بارگذاری نشد</span>}
      </div>

      <div className="codegrid">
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

        <div className="stack">
          {busy && phase === 'loading' && (
            <Card>
              <p className="muted" style={{ margin: 0 }}>
                {status} بار اول حدود ۳۰ مگابایت دانلود می‌شود و بعد در مرورگر ذخیره می‌ماند.
              </p>
              <div className="bar">
                <i />
              </div>
            </Card>
          )}
          {fail && (
            <Card>
              <p className="err" style={{ margin: 0 }}>
                {fail}
              </p>
            </Card>
          )}
          {(lines.length > 0 || (result && result.error)) && (
            <Card title="خروجی" sub={result ? `${result.ms} ms` : ''}>
              <pre className="console">
                {lines.map((l, i) => (
                  <span key={i} className={l.stream === 'err' ? 'ce' : ''}>
                    {l.text + '\n'}
                  </span>
                ))}
                {result && result.error && <span className="ce">{result.error}</span>}
              </pre>
            </Card>
          )}
          {result && result.figs.map((f, i) => <Figure key={i} fig={f} index={i} />)}
          {result &&
            result.images.map((b, i) => (
              <Card key={i} title={`matplotlib · ${i + 1}`} sub="تصویر">
                <img className="mpl" alt={`figure ${i + 1}`} src={`data:image/png;base64,${b}`} />
              </Card>
            ))}
          {!result && !busy && !fail && lines.length === 0 && (
            <Card>
              <p className="muted" style={{ margin: 0 }}>
                کد را بنویس یا از «مثال‌ها» یکی را انتخاب کن و «اجرا» را بزن. نمودارهای lab تعاملی‌اند؛ سه‌بعدی‌ها را با ماوس بچرخان.
              </p>
            </Card>
          )}
          {result && !result.error && result.figs.length === 0 && result.images.length === 0 && (
            <Card>
              <p className="muted" style={{ margin: 0 }}>
                نموداری ساخته نشد. با plot، surf یا matplotlib رسم کن.
              </p>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
