import { useMemo } from 'react'
import { useLab } from '../app/store.js'
import { Card, Field, Seg, Chips } from '../components/ui.jsx'
import AdvPlot from '../components/AdvPlot.jsx'
import Tex from '../components/Tex.jsx'
import { FT_SIGS, ftSig, ftNumeric, aliasFreq } from '../engine/ft.js'

const lin = (a, b, n) => Array.from({ length: n }, (_, i) => a + ((b - a) * i) / (n - 1))

export default function FTLab() {
  const ft = useLab(s => s.ft)
  const patch = useLab(s => s.patch)
  const set = o => patch('ft', o)
  const { mode, sig, W, f, fs } = ft
  const X = useMemo(() => {
    if (mode === 'samp') return null
    return ftNumeric(t => ftSig(sig, W, t), lin(-15, 15, 181))
  }, [mode, sig, W])
  const fa = aliasFreq(f, fs)

  const cfg = useMemo(() => {
    if (mode !== 'samp') {
      const ts = lin(-4, 4, 400), ws = lin(-15, 15, 181), m = X.map(r => r.mag), mx = Math.max(...m)
      return { key: 'ft' + sig, top: { title: 'x(t)', xlabel: 't (s)', xr: [-4, 4], yr: [-0.3, 1.4], layers: [{ x: ts, y: ts.map(t => ftSig(sig, W, t)), color: '--hi', kind: 'area', label: 'x(t)' }] },
        bot: { title: 'طیف دامنه', xlabel: 'ω (rad/s)', ylabel: '|X(jω)|', xr: [-15, 15], yr: [-0.05 * mx, mx * 1.15], layers: [{ x: ws, y: m, color: '--amber', kind: 'area', label: '|X(jω)|' }], vlines: sig === 'rect' ? [{ x: (2 * Math.PI) / W, label: '2π/W' }, { x: (-2 * Math.PI) / W }] : [] } }
    }
    if (mode === 'samp') {
      const ts = lin(0, 2, 600), ns = Array.from({ length: Math.floor(2 * fs) + 1 }, (_, n) => n / fs), im = [], org = []
      for (let k = -3; k <= 3; k++) for (const q of [f, -f]) { const z = q + k * fs; if (Math.abs(z) <= 30) (k === 0 ? org : im).push(z) }
      return { key: 'samp', top: { title: 'حوزه‌ی زمان', xlabel: 't (s)', xr: [0, 2], yr: [-1.3, 1.3], layers: [{ x: ts, y: ts.map(t => Math.cos(2 * Math.PI * f * t)), color: '--hi', label: 'سیگنال واقعی' }, { x: ts, y: ts.map(t => Math.cos(2 * Math.PI * fa * t)), color: '--rose', lw: 1.5, label: `بازسازی (${fa} Hz)` }, { x: ns, y: ns.map(t => Math.cos(2 * Math.PI * f * t)), color: '--amber', kind: 'dots', label: 'نمونه‌ها' }] },
        bot: { title: 'طیف نمونه‌ها', xlabel: 'f (Hz)', xr: [-30, 30], yr: [-0.1, 1.3], layers: [{ x: im, y: im.map(() => 1), color: '--amber', kind: 'stem', label: 'تکرارها' }, { x: org, y: org.map(() => 1), color: '--rose', kind: 'stem', label: 'اصلی' }], vlines: [{ x: fs / 2, label: 'fs/2' }, { x: -fs / 2 }] } }
    }
  }, [mode, sig, W, f, fs, X])

  return (
    <div className="pzgrid">
      <Card title="تنظیمات">
        <Seg value={mode} onChange={v => set({ mode: v })} options={[{ value: 'ft', label: 'تبدیل فوریه' }, { value: 'samp', label: 'نمونه‌برداری' }]} />
        {mode === 'ft' && (<>
          <Chips value={sig} onChange={v => set({ sig: v })} options={FT_SIGS.map(s => ({ value: s.id, label: s.label }))} />
          <Field label="پهنا W" value={W} min={0.2} max={3} step={0.1} onChange={v => set({ W: v })} />
          <Tex>{String.raw`X(j\omega)=\int_{-\infty}^{\infty}x(t)\,e^{-j\omega t}\,dt`}</Tex>
          <p className="pzs">هرچه سیگنال در زمان فشرده‌تر، طیف پهن‌تر (رابطه‌ی عکس).</p>
        </>)}
        {mode === 'samp' && (<>
          <Field label="فرکانس سیگنال f (Hz)" value={f} min={1} max={15} step={0.5} onChange={v => set({ f: v })} />
          <Field label="نرخ نمونه‌برداری fs (Hz)" value={fs} min={3} max={30} step={1} onChange={v => set({ fs: v })} />
          <Tex>{String.raw`f_{alias}=\left|f-f_s\,\mathrm{round}(f/f_s)\right|,\quad f_s>2f`}</Tex>
          <p className="pzs" style={{ color: fs > 2 * f ? 'var(--green)' : 'var(--rose)' }}>
            {fs > 2 * f ? `نایکوئیست رعایت شده (fs > ${2 * f} Hz): بازسازی ممکن است.` : `aliasing! سیگنال ${f} هرتز مثل ${fa} هرتز دیده می‌شود.`}
          </p>
        </>)}
      </Card>
      <div className="pzr">
        <Card title="حوزه‌ی زمان"><AdvPlot {...cfg.top} resetKey={cfg.key} /></Card>
        <Card title="حوزه‌ی فرکانس"><AdvPlot {...cfg.bot} resetKey={cfg.key} /></Card>
      </div>
    </div>
  )
}
