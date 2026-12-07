import { useEffect, useMemo, useRef } from 'react'
import { useLab } from '../app/store.js'
import { Card, Field, Seg, Chips } from '../components/ui.jsx'
import { FT_SIGS, ftSig, ftNumeric, aliasFreq, amSpectrum } from '../engine/ft.js'

const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim()
const lin = (a, b, n) => Array.from({ length: n }, (_, i) => a + ((b - a) * i) / (n - 1))

function draw(cv, layers, xr, yr, label) {
  const c = cv.getContext('2d'), w = cv.width, h = cv.height
  const X = x => ((x - xr[0]) / (xr[1] - xr[0])) * w, Y = y => h - ((y - yr[0]) / (yr[1] - yr[0])) * h
  c.clearRect(0, 0, w, h)
  c.strokeStyle = css('--axis'); c.lineWidth = 1
  c.beginPath(); c.moveTo(0, Y(0)); c.lineTo(w, Y(0)); c.moveTo(X(0), 0); c.lineTo(X(0), h); c.stroke()
  for (const L of layers) {
    c.strokeStyle = c.fillStyle = css(L.color); c.lineWidth = L.lw || 2
    if (L.stem || L.dots) {
      L.x.forEach((x, i) => {
        if (L.stem) { c.beginPath(); c.moveTo(X(x), Y(0)); c.lineTo(X(x), Y(L.y[i])); c.stroke() }
        c.beginPath(); c.arc(X(x), Y(L.y[i]), L.stem ? 4 : 5, 0, 7); c.fill()
      })
    } else {
      c.beginPath()
      L.x.forEach((x, i) => (i ? c.lineTo(X(x), Y(L.y[i])) : c.moveTo(X(x), Y(L.y[i]))))
      c.stroke()
    }
  }
  c.fillStyle = css('--t2'); c.font = '12px Vazirmatn, sans-serif'; c.fillText(label, 8, 16)
}

export default function FTLab() {
  const ft = useLab(s => s.ft)
  const patch = useLab(s => s.patch)
  const a = useRef(), b = useRef()
  const set = o => patch('ft', o)
  const { mode, sig, W, f, fs, fm, fc, mu } = ft
  const X = useMemo(() => {
    if (mode !== 'ft') return null
    return ftNumeric(t => ftSig(sig, W, t), lin(-15, 15, 181))
  }, [mode, sig, W])
  const fa = aliasFreq(f, fs)

  useEffect(() => {
    if (mode === 'ft') {
      const ts = lin(-4, 4, 400)
      draw(a.current, [{ x: ts, y: ts.map(t => ftSig(sig, W, t)), color: '--hi' }], [-4, 4], [-0.2, 1.3], 'x(t)')
      const m = X.map(r => r.mag)
      draw(b.current, [{ x: lin(-15, 15, 181), y: m, color: '--amber' }], [-15, 15], [-0.05 * Math.max(...m), Math.max(...m) * 1.15], '|X(jω)|  ·  ω از ‎−۱۵ تا ۱۵')
    } else if (mode === 'samp') {
      const ts = lin(0, 2, 600), ns = Array.from({ length: Math.floor(2 * fs) + 1 }, (_, n) => n / fs)
      draw(a.current, [
        { x: ts, y: ts.map(t => Math.cos(2 * Math.PI * f * t)), color: '--hi' },
        { x: ts, y: ts.map(t => Math.cos(2 * Math.PI * fa * t)), color: '--rose', lw: 1.5 },
        { x: ns, y: ns.map(t => Math.cos(2 * Math.PI * f * t)), color: '--amber', dots: true }
      ], [0, 2], [-1.3, 1.3], 'آبی: سیگنال واقعی · زرد: نمونه‌ها · قرمز: آنچه از نمونه‌ها بازسازی می‌شود')
      const xs = [], ys = [], cs = []
      for (let k = -3; k <= 3; k++) for (const s of [f, -f]) { const q = s + k * fs; if (Math.abs(q) <= 30) { xs.push(q); ys.push(1); cs.push(k === 0) } }
      draw(b.current, [
        { x: xs.filter((_, i) => !cs[i]), y: ys.filter((_, i) => !cs[i]), color: '--amber', stem: true },
        { x: xs.filter((_, i) => cs[i]), y: ys.filter((_, i) => cs[i]), color: '--rose', stem: true }
      ], [-30, 30], [-0.1, 1.3], 'طیف نمونه‌ها: قرمز = اصلی، زرد = تکرارهای ناشی از نمونه‌برداری')
    } else {
      const ts = lin(0, 1, 1200), env = ts.map(t => 1 + mu * Math.cos(2 * Math.PI * fm * t))
      draw(a.current, [
        { x: ts, y: ts.map((t, i) => env[i] * Math.cos(2 * Math.PI * fc * t)), color: '--hi', lw: 1 },
        { x: ts, y: env, color: '--amber' }, { x: ts, y: env.map(v => -v), color: '--amber' }
      ], [0, 1], [-2.6, 2.6], 's(t) = (1 + μ·m(t))·cos(2πf_c t)  ·  پوش زرد')
      const L = amSpectrum(fc, fm, mu)
      draw(b.current, [{ x: L.map(l => l.f), y: L.map(l => l.a), color: '--green', stem: true }], [0, fc + 5 * fm], [-0.1, 1.3], 'طیف دامنه: حامل و دو کناره (فرکانس مثبت)')
    }
  }, [ft, X])

  return (
    <div className="pzgrid">
      <Card title="تنظیمات">
        <Seg value={mode} onChange={v => set({ mode: v })} options={[{ value: 'ft', label: 'تبدیل فوریه' }, { value: 'samp', label: 'نمونه‌برداری' }, { value: 'am', label: 'مدولاسیون AM' }]} />
        {mode === 'ft' && (<>
          <Chips value={sig} onChange={v => set({ sig: v })} options={FT_SIGS.map(s => ({ value: s.id, label: s.label }))} />
          <Field label="پهنا W" value={W} min={0.2} max={3} step={0.1} onChange={v => set({ W: v })} />
          <p className="pzs">هرچه سیگنال در زمان فشرده‌تر، طیف پهن‌تر (رابطه‌ی عکس).</p>
        </>)}
        {mode === 'samp' && (<>
          <Field label="فرکانس سیگنال f (Hz)" value={f} min={1} max={15} step={0.5} onChange={v => set({ f: v })} />
          <Field label="نرخ نمونه‌برداری fs (Hz)" value={fs} min={3} max={30} step={1} onChange={v => set({ fs: v })} />
          <p className="pzs" style={{ color: fs > 2 * f ? 'var(--green)' : 'var(--rose)' }}>
            {fs > 2 * f ? `نایکوئیست رعایت شده (fs > ${2 * f} Hz): بازسازی ممکن است.` : `aliasing! سیگنال ${f} هرتز مثل ${fa} هرتز دیده می‌شود.`}
          </p>
        </>)}
        {mode === 'am' && (<>
          <Field label="حامل f_c (Hz)" value={fc} min={10} max={30} step={1} onChange={v => set({ fc: v })} />
          <Field label="پیام f_m (Hz)" value={fm} min={1} max={5} step={0.5} onChange={v => set({ fm: v })} />
          <Field label="عمق مدولاسیون μ" value={mu} min={0} max={1.5} step={0.05} onChange={v => set({ mu: v })} />
          <p className="pzs" style={{ color: mu <= 1 ? 'var(--green)' : 'var(--rose)' }}>{mu <= 1 ? 'پوش، شکل پیام را حفظ می‌کند (آشکارساز پوش کار می‌کند).' : 'بیش‌مدولاسیون: پوش وارونه می‌شود و پیام اعوجاج پیدا می‌کند.'}</p>
        </>)}
      </Card>
      <div className="pzr">
        <Card title="حوزه‌ی زمان"><canvas ref={a} width={560} height={230} className="pzc" /></Card>
        <Card title="حوزه‌ی فرکانس"><canvas ref={b} width={560} height={230} className="pzc" /></Card>
      </div>
    </div>
  )
}
