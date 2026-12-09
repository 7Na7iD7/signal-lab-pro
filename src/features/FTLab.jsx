import { useMemo } from 'react'
import { useLab } from '../app/store.js'
import { Card, Field, Seg, Chips } from '../components/ui.jsx'
import AdvPlot from '../components/AdvPlot.jsx'
import Tex from '../components/Tex.jsx'
import Chart3D from '../scene3d/Chart3D.jsx'
import { eulerSetup, numericCoef, fmtC, helices } from '../engine/eulerseries.js'
import { FT_SIGS, ftSig, ftNumeric, aliasFreq, ltiOut, quantize } from '../engine/ft.js'

const sinc = x => (Math.abs(x) < 1e-9 ? 1 : Math.sin(Math.PI * x) / (Math.PI * x))
const lin = (a, b, n) => Array.from({ length: n }, (_, i) => a + ((b - a) * i) / (n - 1))

function Deriv({ esrc, duty, co }) {
  const d = +duty.toFixed(3), rows = [1, 2, 3, 4].map(k => <Tex key={k} block={false}>{`a_{${k}}=${fmtC(co.get(k).re, co.get(k).im)}`}</Tex>)
  if (esrc === 'pulse') return (
    <>
      <p className="note">قطار پالس: x(t)=1 برای 0 ≤ t &lt; τ₀، سپس صفر؛ T=1 و ω₀=2π.</p>
      <Tex>{String.raw`a_k=\dfrac{1}{T}\int_{T}x(t)\,e^{-jk\omega_0t}dt=\int_{0}^{${d}}e^{-jk2\pi t}\,dt`}</Tex>
      <Tex>{String.raw`k=0:\quad a_0=\int_{0}^{${d}}dt=${d}\;\;(\text{مساحت}/T)`}</Tex>
      <Tex>{String.raw`k\neq0:\quad a_k=\left[\dfrac{e^{-jk2\pi t}}{-jk2\pi}\right]_{0}^{${d}}=\dfrac{1-e^{-jk2\pi\cdot ${d}}}{jk2\pi}`}</Tex>
      <Tex>{String.raw`=e^{-jk\pi ${d}}\;\dfrac{\sin(k\pi ${d})}{k\pi}`}</Tex>
      {rows}
    </>
  )
  return (
    <>
      <p className="note">دندانه‌ای: x(t)=t برای 0 ≤ t &lt; 1 ؛ T=1.</p>
      <Tex>{String.raw`a_0=\int_{0}^{1}t\,dt=\dfrac12`}</Tex>
      <Tex>{String.raw`a_k=\int_{0}^{1}t\,e^{-jk2\pi t}dt\;,\quad u=t,\; dv=e^{-jk2\pi t}dt`}</Tex>
      <Tex>{String.raw`a_k=\left[\dfrac{t\,e^{-jk2\pi t}}{-jk2\pi}\right]_{0}^{1}+\dfrac{1}{jk2\pi}\int_{0}^{1}e^{-jk2\pi t}dt=\dfrac{1}{-jk2\pi}+0`}</Tex>
      <Tex>{String.raw`a_k=\dfrac{j}{2\pi k}\quad(k\neq0)`}</Tex>
      {rows}
    </>
  )
}

export default function FTLab() {
  const ft = useLab(s => s.ft), patch = useLab(s => s.patch), set = o => patch('ft', o)
  const { mode, sig, W, f, fs, bits = 4, tau = 0.5, dc = '1', terms = '0.5 1; 1 2; 0.6667 3', esrc = 'cos', duty = 0.25 } = ft
  const fa = aliasFreq(f, fs)
  const cfg = useMemo(() => {
    if (mode === 'euler') {
      const { co, ks, xv, K } = eulerSetup(esrc, dc, terms, duty), ts = lin(-1, 1, 400)
      return { key: 'eul', top: { title: 'x(t) ، دوره‌ی تناوب T = 1', xlabel: 't', xr: [-1, 1], layers: [{ x: ts, y: ts.map(xv), color: '--hi', kind: 'area', label: 'x(t)' }] },
        bot: { title: 'اندازه‌ی ضرایب |a_k|', xlabel: 'k', xr: [-K - 1, K + 1], layers: [{ x: ks, y: ks.map(k => Math.hypot(co.get(k).re, co.get(k).im)), color: '--amber', kind: 'stem', label: '|a_k|' }] } }
    }
    if (mode === 'samp') {
      const ts = lin(0, 2, 600), ns = Array.from({ length: Math.floor(2 * fs) + 1 }, (_, n) => n / fs), im = [], org = []
      for (let k = -3; k <= 3; k++) for (const q of [f, -f]) { const z = q + k * fs; if (Math.abs(z) <= 30) (k === 0 ? org : im).push(z) }
      return { key: 'samp', top: { title: 'حوزه‌ی زمان', xlabel: 't (s)', xr: [0, 2], yr: [-1.3, 1.3], layers: [{ x: ts, y: ts.map(t => Math.cos(2 * Math.PI * f * t)), color: '--hi', label: 'سیگنال واقعی' }, { x: ts, y: ts.map(t => Math.cos(2 * Math.PI * fa * t)), color: '--rose', lw: 1.5, label: `بازسازی (${fa} Hz)` }, { x: ts, y: ts.map(t => ns.reduce((a, tn, n) => a + Math.cos(2 * Math.PI * f * tn) * sinc(fs * t - n), 0)), color: '--green', lw: 1.5, label: 'بازسازی sinc' }, { x: ns, y: ns.map(t => Math.cos(2 * Math.PI * f * t)), color: '--amber', kind: 'dots', label: 'نمونه‌ها' }] },
        bot: { title: 'طیف نمونه‌ها', xlabel: 'f (Hz)', xr: [-30, 30], yr: [-0.1, 1.3], layers: [{ x: im, y: im.map(() => 1), color: '--amber', kind: 'stem', label: 'تکرارها' }, { x: org, y: org.map(() => 1), color: '--rose', kind: 'stem', label: 'اصلی' }], vlines: [{ x: fs / 2, label: 'fs/2' }, { x: -fs / 2 }] } }
    }
    if (mode === 'adc') {
      const xv = t => Math.cos(2 * Math.PI * f * t), ns = Array.from({ length: Math.floor(2 * fs) + 1 }, (_, n) => n / fs), q = ns.map(t => quantize(xv(t), bits)), ts = lin(0, 2, 600)
      const zx = [], zy = []; ns.forEach((t, i) => { zx.push(t, ns[i + 1] ?? 2); zy.push(q[i], q[i]) })
      const err = ns.map((t, i) => xv(t) - q[i]), delta = 2 / (2 ** bits - 1)
      const sqnr = 10 * Math.log10(ns.reduce((a, t) => a + xv(t) ** 2, 0) / Math.max(err.reduce((a, e) => a + e * e, 0), 1e-12))
      return { key: 'adc' + bits, sqnr, delta, top: { title: 'A/D و D/A: نمونه‌برداری، کوانتیزه شدن، نگهدار مرتبه‌ی صفر', xlabel: 't (s)', xr: [0, 2], yr: [-1.4, 1.4], layers: [{ x: ts, y: ts.map(xv), color: '--hi', label: 'x(t)' }, { x: zx, y: zy, color: '--amber', label: `خروجی D/A (${2 ** bits} سطح)` }, { x: ns, y: q, color: '--rose', kind: 'dots', label: 'نمونه‌ی کوانتیزه' }] },
        bot: { title: 'خطای کوانتیزاسیون', xlabel: 't (s)', xr: [0, 2], yr: [-delta * 1.3, delta * 1.3], layers: [{ x: ns, y: err, color: '--rose', kind: 'stem', label: 'e[n]' }], hlines: [{ y: delta / 2, label: '+Δ/2' }, { y: -delta / 2, label: '−Δ/2' }] } }
    }
    if (mode === 'lti') {
      const x = t => ftSig(sig, W, t), ts = lin(-4, 8, 480), ws = lin(0, 15, 121), X = ftNumeric(x, ws).map(r => r.mag), Hm = ws.map(w => 1 / Math.hypot(1, w * tau)), mx = Math.max(...X)
      return { key: 'lti' + sig, top: { title: 'y(t) = x(t) ∗ h(t)', xlabel: 't (s)', xr: [-2, 6], yr: [-0.2, 1.5], layers: [{ x: ts, y: ts.map(x), color: '--hi', label: 'x(t)' }, { x: ts, y: ltiOut(x, tau, ts), color: '--amber', kind: 'area', label: 'y(t)' }] },
        bot: { title: '|Y(jω)| = |X(jω)|·|H(jω)|', xlabel: 'ω (rad/s)', xr: [0, 15], yr: [-0.05 * mx, mx * 1.15], layers: [{ x: ws, y: X, color: '--hi', label: '|X|' }, { x: ws, y: Hm.map(v => v * mx), color: '--rose', lw: 1.5, label: '|H| (مقیاس‌شده)' }, { x: ws, y: X.map((v, i) => v * Hm[i]), color: '--amber', kind: 'area', label: '|Y|' }] } }
    }
    const ts = lin(-4, 4, 400), ws = lin(-15, 15, 181), m = ftNumeric(t => ftSig(sig, W, t), ws).map(r => r.mag), mx = Math.max(...m)
    return { key: 'ft' + sig, top: { title: 'x(t)', xlabel: 't (s)', xr: [-4, 4], yr: [-0.3, 1.4], layers: [{ x: ts, y: ts.map(t => ftSig(sig, W, t)), color: '--hi', kind: 'area', label: 'x(t)' }] },
      bot: { title: 'طیف دامنه', xlabel: 'ω (rad/s)', ylabel: '|X(jω)|', xr: [-15, 15], yr: [-0.05 * mx, mx * 1.15], layers: [{ x: ws, y: m, color: '--amber', kind: 'area', label: '|X(jω)|' }], vlines: sig === 'rect' ? [{ x: (2 * Math.PI) / W, label: '2π/W' }, { x: (-2 * Math.PI) / W }] : [] } }
  }, [mode, sig, W, f, fs, bits, tau, dc, terms, esrc, duty])
  const eul = useMemo(() => {
    if (mode !== 'euler') return null
    const E = eulerSetup(esrc, dc, terms, duty), N = esrc === 'cos' ? 2000 : 20000
    let err = 0
    for (let k = -E.K; k <= E.K; k++) { const n = numericCoef(E.xv, k, N), e = E.co.get(k) || { re: 0, im: 0 }; err = Math.max(err, Math.hypot(n.re - e.re, n.im - e.im)) }
    return { ...E, err }
  }, [mode, dc, terms, esrc, duty])
  // سطح سه‌بعدی هر حالت: تغییر پاسخ با یک پارامتر
  const d3 = useMemo(() => {
    if (mode === 'ft') {
      const Ws = lin(0.2, 3, 20), ws = lin(0, 15, 76), row = w => ftNumeric(t => ftSig(sig, w, t), ws, 10, 0.02).map(r => r.mag), cur = row(W)
      return { sub: 'عمق = پهنای W: هرچه سیگنال کوتاه‌تر، طیف پهن‌تر (اصل عدم قطعیت)', labels: { x: 'ω', y: 'W', z: '|X|' }, items: [{ kind: 'surf', x: ws, y: Ws, z: Ws.map(row) }, { kind: 'line', x: ws, y: ws.map(() => W), z: cur, color: 'amber' }] }
    }
    if (mode === 'lti') {
      const ws = lin(0, 15, 76), X = ftNumeric(t => ftSig(sig, W, t), ws, 10, 0.02).map(r => r.mag), taus = lin(0.1, 2, 20), row = tt => X.map((v, i) => v / Math.hypot(1, ws[i] * tt))
      return { sub: 'عمق = τ: |Y| = |X|·|H|؛ τ بزرگ‌تر یعنی فیلتر پایین‌گذر تنگ‌تر', labels: { x: 'ω', y: 'τ', z: '|Y|' }, items: [{ kind: 'surf', x: ws, y: taus, z: taus.map(row) }, { kind: 'line', x: ws, y: ws.map(() => tau), z: row(tau), color: 'amber' }] }
    }
    if (mode === 'samp') {
      const fv = lin(0.5, 20, 40), sv = lin(3, 30, 28)
      return { sub: 'فرکانس ظاهری بر حسب f و fs؛ نقطه‌ی زرد = وضعیت فعلی', labels: { x: 'f', y: 'fs', z: 'f_alias' }, items: [{ kind: 'surf', x: fv, y: sv, z: sv.map(q => fv.map(v => aliasFreq(v, q))) }, { kind: 'points', x: [f], y: [fs], z: [fa], color: 'amber' }] }
    }
    if (mode === 'adc') {
      const bv = Array.from({ length: 10 }, (_, i) => i + 1), sv = lin(6, 60, 28), tk = lin(0, 2, 200)
      const rms = (b, q) => { let e = 0; for (const t of tk) { const v = Math.cos(2 * Math.PI * f * t), z = quantize(Math.cos(2 * Math.PI * f * (Math.floor(t * q) / q)), b); e += (v - z) ** 2 } return Math.max(-70, 10 * Math.log10(e / tk.length + 1e-12)) }
      return { sub: 'خطای RMS بازسازی (dB) بر حسب نرخ نمونه‌برداری و تعداد بیت؛ هر دو باید بالا باشند', labels: { x: 'fs', y: 'bits', z: 'dB' }, items: [{ kind: 'surf', x: sv, y: bv, z: bv.map(b => sv.map(q => rms(b, q))) }, { kind: 'points', x: [fs], y: [bits], z: [rms(bits, fs)], color: 'amber' }] }
    }
    if (mode === 'euler') {
      const E = eulerSetup(esrc, dc, terms, duty), ts = lin(-1, 1, 240), hs = helices(E.co, ts), cols = ['hi', 'rose', 'green', 'violet']
      const items = hs.map((h, i) => ({ kind: 'line', x: ts, y: h.re, z: h.im, color: cols[i % 4] }))
      items.push({ kind: 'line', x: ts, y: ts.map((_, i) => hs.reduce((a, h) => a + h.re[i], 0)), z: ts.map(() => 0), color: 'amber' })
      return { sub: 'هر جمله a_k·e^{jkω₀t} یک مارپیچ در فضای (t, Re, Im) است؛ مجموع همه‌ی مارپیچ‌ها (زرد) در صفحه‌ی Im=0 می‌افتد و همان x(t) است', labels: { x: 't', y: 'Re', z: 'Im' }, items }
    }
    return null
  }, [mode, sig, W, f, fs, bits, tau, dc, terms, esrc, duty])
  const sigUI = <><Chips value={sig} onChange={v => set({ sig: v })} options={FT_SIGS.map(s => ({ value: s.id, label: s.label }))} /><Field label="پهنا W" value={W} min={0.2} max={3} step={0.1} onChange={v => set({ W: v })} /></>
  return (
    <div className="pzgrid">
      <Card title="تنظیمات">
        <Seg value={mode} onChange={v => set({ mode: v })} options={[{ value: 'ft', label: 'تبدیل فوریه' }, { value: 'lti', label: 'خروجی LTI' }, { value: 'samp', label: 'نمونه‌برداری' }, { value: 'adc', label: 'A/D و D/A' }, { value: 'euler', label: 'ضرایب (اویلر)' }]} />
        {mode === 'ft' && (<>{sigUI}<Tex>{String.raw`X(j\omega)=\int_{-\infty}^{\infty}x(t)\,e^{-j\omega t}\,dt`}</Tex><p className="pzs">هرچه سیگنال در زمان فشرده‌تر، طیف پهن‌تر (رابطه‌ی عکس).</p></>)}
        {mode === 'lti' && (<>{sigUI}<Field label="ثابت زمانی τ = RC" value={tau} min={0.1} max={2} step={0.05} onChange={v => set({ tau: v })} /><Tex>{String.raw`Y(j\omega)=X(j\omega)\,H(j\omega),\quad H(j\omega)=\dfrac{1}{1+j\omega\tau}`}</Tex><p className="pzs">کانولوشن در زمان = ضرب در فرکانس. فیلتر RC بخش‌های پرفرکانس را می‌کاهد و پالس را پخش می‌کند.</p></>)}
        {mode === 'euler' && eul && (<>
          <Chips value={esrc} onChange={v => set({ esrc: v })} options={[{ value: 'cos', label: 'جمع کسینوس‌ها' }, { value: 'pulse', label: 'قطار پالس' }, { value: 'saw', label: 'دندانه‌ای' }]} />
          {esrc === 'pulse' && <Field label="نسبت پالس τ₀/T" value={duty} min={0.05} max={0.95} step={0.05} onChange={v => set({ duty: v })} />}
          {esrc !== 'cos' ? <Deriv esrc={esrc} duty={duty} co={eul.co} /> : (<>
          <Field label="مقدار ثابت a₀" value={+dc || 0} min={-3} max={3} step={0.1} onChange={v => set({ dc: String(v) })} />
          <label className="blf"><span>A k φ°</span><input dir="ltr" value={terms} onChange={e => set({ terms: e.target.value })} /></label>
          <p className="note">هر جمله: دامنه، شماره‌ی هارمونیک و فاز به درجه؛ جمله‌ها با ; جدا می‌شوند. برای سینوس فاز −۹۰ بگذار: sin θ = cos(θ − 90°).</p>
          <Tex>{String.raw`\cos\theta=\dfrac{e^{j\theta}+e^{-j\theta}}{2}\;\Rightarrow\; A\cos(k\omega_0t+\varphi)=\dfrac{A}{2}e^{j\varphi}e^{jk\omega_0t}+\dfrac{A}{2}e^{-j\varphi}e^{-jk\omega_0t}`}</Tex>
          {eul.T.filter(q => q.k).map((q, i) => { const c = eul.co.get(q.k), a = (q.A / 2) * Math.cos(q.phi), b = (q.A / 2) * Math.sin(q.phi); return <Tex key={i} block={false}>{`${q.A}\\cos(${q.k}\\omega_0 t${q.deg ? (q.deg > 0 ? '+' : '') + q.deg + '^{\\circ}' : ''})\\Rightarrow a_{${q.k}}=\\tfrac{${q.A}}{2}e^{j${q.deg}^{\\circ}}=${fmtC(a, b)},\\; a_{-${q.k}}=${fmtC(a, -b)}`}</Tex> })}
          <Tex>{`a_0=${fmtC(eul.co.get(0).re, 0)}`}</Tex>
          </>)}
          <p className="pzs" style={{ color: eul.err < (esrc === 'cos' ? 1e-6 : 2e-3) ? 'var(--green)' : 'var(--rose)' }}>بررسی با انتگرال a_k = (1/T)∫x(t)e^(−jkω₀t)dt: بیشینه‌ی اختلاف {eul.err.toExponential(1)} {eul.err < (esrc === 'cos' ? 1e-6 : 2e-3) ? '✓' : ''}</p>
        </>)}
        {mode === 'samp' && (<>
          <Field label="فرکانس سیگنال f (Hz)" value={f} min={1} max={15} step={0.5} onChange={v => set({ f: v })} />
          <Field label="نرخ نمونه‌برداری fs (Hz)" value={fs} min={3} max={30} step={1} onChange={v => set({ fs: v })} />
          <Tex>{String.raw`f_{alias}=\left|f-f_s\,\mathrm{round}(f/f_s)\right|,\quad f_s>2f`}</Tex>
          <p className="pzs" style={{ color: fs > 2 * f ? 'var(--green)' : 'var(--rose)' }}>{fs > 2 * f ? `نایکوئیست رعایت شده (fs > ${2 * f} Hz): بازسازی ممکن است.` : `aliasing! سیگنال ${f} هرتز مثل ${fa} هرتز دیده می‌شود.`}</p>
        </>)}
        {mode === 'adc' && (<>
          <Field label="فرکانس سیگنال f (Hz)" value={f} min={1} max={10} step={0.5} onChange={v => set({ f: v })} />
          <Field label="نرخ نمونه‌برداری fs (Hz)" value={fs} min={8} max={60} step={1} onChange={v => set({ fs: v })} />
          <Field label="تعداد بیت" value={bits} min={1} max={8} step={1} onChange={v => set({ bits: v })} />
          <Tex>{String.raw`\Delta=\dfrac{2}{2^{b}-1},\qquad |e[n]|\le \dfrac{\Delta}{2}`}</Tex>
          <p className="pzs">سیگنال دیجیتال = نمونه‌برداری + دامنه‌ی محدود به {2 ** bits} سطح. SQNR اندازه‌گیری‌شده ≈ {cfg.sqnr?.toFixed(1)} dB (نظری ≈ {(6.02 * bits + 1.76).toFixed(1)} dB).</p>
        </>)}
      </Card>
      <div className="pzr">
        <Card title={mode === 'lti' ? 'حوزه‌ی زمان: کانولوشن' : 'حوزه‌ی زمان'}><AdvPlot {...cfg.top} resetKey={cfg.key} /></Card>
        <Card title={mode === 'adc' ? 'خطا' : 'حوزه‌ی فرکانس'}><AdvPlot {...cfg.bot} resetKey={cfg.key} /></Card>
        {d3 && <Card title="سطح سه‌بعدی" sub={d3.sub}><Chart3D items={d3.items} labels={d3.labels} height={420} /></Card>}
      </div>
    </div>
  )
}
