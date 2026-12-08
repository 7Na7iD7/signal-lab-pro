import { useEffect, useMemo, useRef, useState } from 'react'
import { useLab } from '../app/store.js'
import { Card, Icon } from '../components/ui.jsx'
import Plot from '../components/AdvPlot.jsx'
import Chart3D from '../scene3d/Chart3D.jsx'
import { EXAMPLES } from '../engine/examples.js'
import { highlight } from '../engine/highlight.js'
import { loadPython, runPython, stopPython } from '../engine/pyclient.js'

const KEY = 'signal-lab-code'

function range(series) {
  let lo = Infinity
  let hi = -Infinity
  for (const s of series) {
    for (const v of s.x) {
      if (v === null) continue
      lo = Math.min(lo, v)
      hi = Math.max(hi, v)
    }
  }
  if (!Number.isFinite(lo)) return [-1, 1]
  if (hi - lo < 1e-12) return [lo - 1, hi + 1]
  const pad = (hi - lo) * 0.04
  return [lo - pad, hi + pad]
}

function Axes({ ax }) {
  const isThree = ax.three.length > 0
  const series = useMemo(
    () =>
      ax.series.map(s => ({
        kind: s.kind,
        x: s.x,
        y: s.y,
        color: s.color,
        label: s.label,
        width: s.width,
        dash: s.dash ? [6, 4] : undefined,
        r: 3.2
      })),
    [ax.series]
  )
  const xr = ax.xlim || range(ax.series)
  if (isThree) return <Chart3D items={ax.three} labels={{ x: ax.xlabel, y: ax.ylabel, z: ax.zlabel }} height={ax.three.length ? 420 : 300} />
  return <Plot series={series} xRange={xr} yRange={ax.ylim || undefined} height={250} xLabel={ax.xlabel} yLabel={ax.ylabel} />
}

function Figure({ fig, index }) {
  const cols = Math.max(1, fig.cols)
  const hasThree = fig.axes.some(a => a.three.length)
  return (
    <Card title={fig.title || `Figure ${index + 1}`} sub={hasThree ? 'تعاملی · سه‌بعدی' : 'تعاملی'}>
      <div className="figgrid" style={{ gridTemplateColumns: `repeat(${cols},minmax(0,1fr))` }}>
        {fig.axes.map((ax, i) => (
          <div key={i} className="figcell">
            {ax.title && <p className="axt lt">{ax.title}</p>}
            <Axes ax={ax} />
          </div>
        ))}
      </div>
    </Card>
  )
}

export default function CodeLab() {
  const theme = useLab(s => s.theme)
  const [code, setCode] = useState(() => {
    try {
      return localStorage.getItem(KEY) || EXAMPLES[0].code
    } catch {
      return EXAMPLES[0].code
    }
  })
  const [phase, setPhase] = useState('idle')
  const [status, setStatus] = useState('')
  const [lines, setLines] = useState([])
  const [result, setResult] = useState(null)
  const [fail, setFail] = useState('')
  const [hasNumpy, setHasNumpy] = useState(null)
  const area = useRef(null)
  const pre = useRef(null)
  const gutter = useRef(null)
  const runRef = useRef(null)

  useEffect(() => {
    const id = setTimeout(() => {
      try {
        localStorage.setItem(KEY, code)
      } catch {
        return
      }
    }, 400)
    return () => clearTimeout(id)
  }, [code])

  const html = useMemo(() => highlight(code), [code])
  const count = code.split('\n').length

  const sync = () => {
    if (!area.current) return
    pre.current.scrollTop = area.current.scrollTop
    pre.current.scrollLeft = area.current.scrollLeft
    gutter.current.scrollTop = area.current.scrollTop
  }

  const run = async () => {
    if (phase === 'running' || phase === 'loading') return
    setFail('')
    setLines([])
    setResult(null)
    try {
      setPhase('loading')
      setStatus('آماده‌سازی…')
      const info = await loadPython(setStatus)
      setHasNumpy(info.numpy)
      setPhase('running')
      const r = await runPython(code, theme, m => setLines(l => [...l, m]))
      setResult(r)
      setPhase('idle')
    } catch (e) {
      if (e.message === 'stopped') {
        setPhase('idle')
        setLines(l => [...l, { stream: 'err', text: 'اجرا متوقف شد' }])
      } else {
        setFail(`اتصال برقرار نشد یا موتور Python بارگذاری نشد. اینترنت را بررسی و دوباره امتحان کن. (${e.message})`)
        setPhase('idle')
      }
    }
  }
  runRef.current = run

  const stop = () => {
    stopPython()
    setPhase('idle')
    setStatus('')
    setLines(l => [...l, { stream: 'err', text: 'اجرا متوقف شد؛ دفعه‌ی بعد موتور دوباره بارگذاری می‌شود' }])
  }

  const onKey = e => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault()
      runRef.current()
      return
    }
    if (e.key === 'Tab') {
      e.preventDefault()
      const t = e.target
      const a = t.selectionStart
      const b = t.selectionEnd
      const next = code.slice(0, a) + '    ' + code.slice(b)
      setCode(next)
      requestAnimationFrame(() => {
        t.selectionStart = t.selectionEnd = a + 4
      })
    }
  }

  const busy = phase !== 'idle'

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
