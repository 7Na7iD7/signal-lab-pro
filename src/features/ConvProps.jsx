import { useMemo } from 'react'
import { useLab } from '../app/store.js'
import { Card } from '../components/ui.jsx'
import AdvPlot from '../components/AdvPlot.jsx'
import Tex from '../components/Tex.jsx'
import Chart3D from '../scene3d/Chart3D.jsx'
import { Chips, Field } from '../components/ui.jsx'
import { FT_SIGS, ftSig } from '../engine/ft.js'
import { parseSeq, convolve, addSeq, maxDiff } from '../engine/convprops.js'

const idx = a => a.map((_, i) => i)
const lin = (a, b, n) => Array.from({ length: n }, (_, i) => a + ((b - a) * i) / (n - 1))

// سطح x(τ)·h(t−τ) روی صفحه‌ی (τ, t): برش در t₀ ، مساحت زیر برش = y(t₀)
function ConvSurface() {
  const s = useLab(st => st.cprop), patch = useLab(st => st.patch), set = o => patch('cprop', o)
  const { sx = 'rect', sh = 'exp', W = 1, t0 = 1 } = s
  const d = useMemo(() => {
    const taus = lin(-3, 5, 81), ts = lin(-3, 5, 61), dtau = taus[1] - taus[0], x = u => ftSig(sx, W, u), h = u => ftSig(sh, W, u)
    const prod = t => taus.map(u => x(u) * h(t - u)), area = t => prod(t).reduce((a, v) => a + v, 0) * dtau
    return { taus, ts, z: ts.map(prod), cur: prod(t0), y: ts.map(area), yt0: area(t0), xs: taus.map(x), hs: taus.map(u => h(t0 - u)) }
  }, [sx, sh, W, t0])
  const items = [{ kind: 'surf', x: d.taus, y: d.ts, z: d.z }, { kind: 'line', x: d.taus, y: d.taus.map(() => t0), z: d.cur, color: 'amber' }, { kind: 'line', x: d.ts.map(() => -3), y: d.ts, z: d.y, color: 'rose' }]
  return (
    <>
      <Card title="سطح سه‌بعدی کانولوشن" sub="خط زرد = برش در t₀ ، منحنی قرمز روی لبه = خروجی y(t) = مساحت هر برش">
        <Chips value={sx} onChange={v => set({ sx: v })} options={FT_SIGS.map(q => ({ value: q.id, label: 'x: ' + q.label }))} />
        <Chips value={sh} onChange={v => set({ sh: v })} options={FT_SIGS.map(q => ({ value: q.id, label: 'h: ' + q.label }))} />
        <Field label="پهنا W" value={W} min={0.3} max={2.5} step={0.1} onChange={v => set({ W: v })} />
        <Field label="لحظه‌ی t₀" value={t0} min={-3} max={5} step={0.1} onChange={v => set({ t0: v })} />
        <Chart3D items={items} labels={{ x: 'τ', y: 't', z: 'x(τ)h(t−τ)' }} height={440} />
      </Card>
      <Card title="برش در t₀" sub={`y(${t0}) = ∫x(τ)h(t₀−τ)dτ ≈ ${+d.yt0.toFixed(4)}`}>
        <AdvPlot xlabel="τ" height={220} layers={[{ x: d.taus, y: d.xs, color: 'hi', label: 'x(τ)' }, { x: d.taus, y: d.hs, color: 'rose', label: 'h(t₀−τ)' }, { x: d.taus, y: d.cur, color: 'amber', kind: 'area', label: 'حاصل‌ضرب' }]} resetKey={sx + sh} />
      </Card>
    </>
  )
}
export default function ConvProps() {
  const s = useLab(st => st.cprop), patch = useLab(st => st.patch), set = o => patch('cprop', o)
  const r = useMemo(() => {
    const x = parseSeq(s.x), h1 = parseSeq(s.h1), h2 = parseSeq(s.h2)
    if (!x || !h1 || !h2) return null
    const xh = convolve(x, h1), hx = convolve(h1, x), l = convolve(x, addSeq(h1, h2)), rr = addSeq(convolve(x, h1), convolve(x, h2))
    return { x, h1, xh, hx, l, rr, d1: maxDiff(xh, hx), d2: maxDiff(l, rr) }
  }, [s])
  const inp = (k, label) => <label className="blf"><span>{label}</span><input dir="ltr" value={s[k]} onChange={e => set({ [k]: e.target.value })} /></label>
  const badge = d => <p className="pzs" style={{ color: d < 1e-9 ? 'var(--green)' : 'var(--rose)' }}>{d < 1e-9 ? '✓ دو طرف دقیقاً برابرند' : `اختلاف: ${d.toExponential(2)}`}</p>
  return (
    <div className="pzgrid">
      <Card title="دنباله‌ها" sub="مقدار از n = 0 شروع می‌شود؛ با فاصله جدا کن">
        {inp('x', 'x[n]')}{inp('h1', 'h₁[n]')}{inp('h2', 'h₂[n]')}
        <p className="note">خاصیت‌های صفحه‌ی ۲۰ جزوه: جابه‌جایی و توزیع‌پذیری کانولوشن. مثال پیش‌فرض همان مثال صفحه‌ی ۱۲ است.</p>
      </Card>
      {!r ? <Card title="خطا"><p className="pzs" style={{ color: 'var(--rose)' }}>فقط عدد، با فاصله یا ویرگول.</p></Card> : (
        <div className="pzr">
          <Card title="روش اول: جمع پاسخ‌های شیفت‌یافته" sub="هر x[k] یک نسخه‌ی شیفت‌یافته و مقیاس‌شده‌ی h می‌سازد؛ مجموعشان y[n] است">
            <Tex>{String.raw`y[n]=\sum_k x[k]\,h[n-k]=x[0]h[n]+x[1]h[n-1]+\cdots`}</Tex>
            <AdvPlot xlabel="n" height={220} layers={[...r.x.map((v, k) => v ? { x: r.h1.map((_, j) => k + j), y: r.h1.map(q => q * v), color: ['hi', 'rose', 'green', 'violet', 'amber'][k % 5], kind: 'dots', r: 5, label: `x[${k}]·h[n−${k}]` } : null).filter(Boolean), { x: idx(r.xh), y: r.xh, color: 'amber', kind: 'stem', label: 'مجموع y[n]' }]} resetKey={`m1${s.x}${s.h1}`} />
          </Card>
          <Card title="جابه‌جایی"><Tex>{String.raw`x[n]*h_1[n]=h_1[n]*x[n]`}</Tex>
            <AdvPlot xlabel="n" height={200} layers={[{ x: idx(r.xh), y: r.xh, color: 'amber', kind: 'stem', label: 'x∗h₁' }, { x: idx(r.hx), y: r.hx, color: 'hi', kind: 'dots', r: 6, label: 'h₁∗x' }]} resetKey="c1" />{badge(r.d1)}</Card>
          <Card title="توزیع‌پذیری"><Tex>{String.raw`x*(h_1+h_2)=x*h_1+x*h_2`}</Tex>
            <AdvPlot xlabel="n" height={200} layers={[{ x: idx(r.l), y: r.l, color: 'amber', kind: 'stem', label: 'x∗(h₁+h₂)' }, { x: idx(r.rr), y: r.rr, color: 'hi', kind: 'dots', r: 6, label: 'x∗h₁ + x∗h₂' }]} resetKey="c2" />{badge(r.d2)}</Card>
        </div>
      )}
      <div className="pzr" style={{ gridColumn: '1 / -1' }}><ConvSurface /></div>
    </div>
  )
}
