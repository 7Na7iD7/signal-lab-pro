import { useMemo } from 'react'
import { useLab } from '../app/store.js'
import { Card, Seg, Chips } from '../components/ui.jsx'
import AdvPlot from '../components/AdvPlot.jsx'
import Tex from '../components/Tex.jsx'
import BlockGraph from '../components/BlockGraph.jsx'
import { evalNested, parseBlock, nestedGraph } from '../engine/nested.js'
import Chart3D from '../scene3d/Chart3D.jsx'
import { combine, parsePoly, roots, stepSim, polyTex, realization, trim, pmul, rootLocus } from '../engine/blocks.js'

const q = v => String(+v.toFixed(3))
const Bx = ({ x, y, w = 84, h = 44, t, dim }) => (<g opacity={dim ? 0.35 : 1}><rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx="8" className="bl-b" /><text x={x} y={y} className="bl-t">{t}</text></g>)
const Ar = ({ x1, y1, x2, y2 }) => <line x1={x1} y1={y1} x2={x2} y2={y2} className="bl-w" markerEnd="url(#ar)" />
const Ln = ({ x1, y1, x2, y2 }) => <line x1={x1} y1={y1} x2={x2} y2={y2} className="bl-w" />
const Sm = ({ x, y, a = '+', b = '−' }) => (<g><circle cx={x} cy={y} r="12" className="bl-b" /><text x={x - 18} y={y - 10} className="bl-s">{a}</text><text x={x - 3} y={y + 24} className="bl-s">{b}</text></g>)
const Defs = () => <defs><marker id="ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="var(--t2)" /></marker></defs>

function Topo({ topo, sign }) {
  if (topo === 'series') return (<svg viewBox="0 0 520 110" dir="ltr"><Defs /><Ar x1="20" y1="55" x2="68" y2="55" /><Bx x={110} y={55} t="G₁(s)" /><Ar x1="152" y1="55" x2="248" y2="55" /><Bx x={290} y={55} t="G₂(s)" /><Ar x1="332" y1="55" x2="440" y2="55" /><text x="8" y="40" className="bl-s">u</text><text x="470" y="40" className="bl-s">y</text></svg>)
  if (topo === 'parallel') return (<svg viewBox="0 0 520 170" dir="ltr"><Defs /><Ln x1="20" y1="85" x2="80" y2="85" /><Ln x1="80" y1="40" x2="80" y2="130" /><Ar x1="80" y1="40" x2="168" y2="40" /><Bx x={210} y={40} t="G₁(s)" /><Ln x1="252" y1="40" x2="380" y2="40" /><Ar x1="80" y1="130" x2="168" y2="130" /><Bx x={210} y={130} t="G₂(s)" /><Ln x1="252" y1="130" x2="380" y2="130" /><Ar x1="380" y1="40" x2="380" y2="73" /><Ar x1="380" y1="130" x2="380" y2="97" /><Sm x={380} y={85} a="" b="" /><Ar x1="392" y1="85" x2="480" y2="85" /><text x="8" y="70" className="bl-s">u</text><text x="486" y="70" className="bl-s">y</text></svg>)
  return (<svg viewBox="0 0 520 170" dir="ltr"><Defs /><Ar x1="20" y1="60" x2="108" y2="60" /><Sm x={120} y={60} a="+" b={sign < 0 ? '−' : '+'} /><Ar x1="132" y1="60" x2="198" y2="60" /><Bx x={240} y={60} t="G(s)" /><Ln x1="282" y1="60" x2="420" y2="60" /><Ar x1="420" y1="60" x2="500" y2="60" /><Ln x1="380" y1="60" x2="380" y2="135" /><Ln x1="380" y1="135" x2="282" y2="135" /><Bx x={240} y={135} t="H(s)" /><Ln x1="198" y1="135" x2="120" y2="135" /><Ar x1="120" y1="135" x2="120" y2="74" /><text x="8" y="45" className="bl-s">u</text><text x="486" y="45" className="bl-s">y</text></svg>)
}

function Direct({ num, den }) {
  const { n, a, b } = realization(num, den)
  if (n < 1 || n > 5) return <p className="note">تحقق مستقیم برای مرتبه‌ی ۱ تا ۵ رسم می‌شود.</p>
  const X = k => 150 + 100 * k, xe = X(n) + 70, W = xe + 80
  return (
    <svg viewBox={`0 0 ${W} 215`} dir="ltr" style={{ minWidth: W * 0.8 }}>
      <Defs />
      <Ln x1="20" y1="100" x2="78" y2="100" /><text x="8" y="86" className="bl-s">u</text>
      <Sm x={90} y={100} a="" b="−" /><Ar x1="102" y1="100" x2={X(0)} y2="100" />
      {Array.from({ length: n }, (_, k) => (<g key={k}><Ln x1={X(k)} y1="100" x2={X(k) + 25} y2="100" /><Bx x={X(k) + 50} y={100} w={50} h={36} t="1/s" /><Ar x1={X(k) + 75} y1="100" x2={X(k + 1)} y2="100" /></g>))}
      {b.map((v, i) => (<g key={'b' + i}><Ln x1={X(i)} y1="100" x2={X(i)} y2="20" /><Bx x={X(i)} y={60} w={52} h={24} t={q(v)} dim={!v} /></g>))}
      <Ln x1={X(0)} y1="20" x2={xe - 12} y2="20" /><Sm x={xe} y={20} a="" b="" /><Ar x1={xe + 12} y1="20" x2={xe + 66} y2="20" /><text x={xe + 40} y="8" className="bl-s">y</text>
      {a.map((v, i) => (<g key={'a' + i}><Ln x1={X(i + 1)} y1="100" x2={X(i + 1)} y2="190" /><Bx x={X(i + 1)} y={145} w={52} h={24} t={q(-v)} dim={!v} /></g>))}
      <Ln x1={X(n)} y1="190" x2="90" y2="190" /><Ar x1="90" y1="190" x2="90" y2="113" />
      <text x={X(0) - 14} y="116" className="bl-s">p₀</text>
    </svg>
  )
}

const NEST = {
  rl: { name: 'مدار RL (جزوه)', expr: 'fb(G1,G2)', blocks: { G1: '1|1', G2: '0.5 0|1', G3: '1|1', G4: '1|1', G5: '1|1', G6: '1|1' } },
  comb: { name: 'سری + موازی + فیدبک', expr: 'fb(G1*(G2+G3),G4)', blocks: { G1: '10|1 2', G2: '1|1 1', G3: '2|1 3', G4: '1|1', G5: '1|1', G6: '1|1' } },
  p9: { name: 'شکل صفحه‌ی ۹ (T₁…T₆)', expr: 'fb(G1*(G2+G3)+G4*G5,G6)', blocks: { G1: '4|1 2', G2: '1|1 1', G3: '2|1 3', G4: '1|1 5', G5: '1|1 4', G6: '1|1 6' } },
  unity: { name: 'فیدبک واحد', expr: 'fb(G1)', blocks: { G1: '10|1 2 0', G2: '1|1', G3: '1|1', G4: '1|1', G5: '1|1', G6: '1|1' } }
}

export default function BlockLab() {
  const s = useLab(st => st.blk), patch = useLab(st => st.patch)
  const set = o => patch('blk', o)
  const { topo, sign } = s
  const r = useMemo(() => {
    const G = { n: parsePoly(s.g1n), d: parsePoly(s.g1d) }, H = { n: parsePoly(s.g2n), d: parsePoly(s.g2d) }
    let T, graph
    if (topo === 'nested') {
      try {
        const bk = Object.fromEntries(Object.entries(s.blocks || {}).map(([k, v]) => [k, parseBlock(v)]).filter(([, v]) => v))
        const e = evalNested(s.expr, bk); T = e.tf; graph = nestedGraph(e.ast)
      } catch (err) { return { err: 'عبارت یا بلوک‌ها معتبر نیست: ' + err.message } }
    } else {
      if (!G.n || !G.d || (topo !== 'direct' && (!H.n || !H.d))) return { err: 'ضرایب را با فاصله یا ویرگول بنویس، مثلاً «1 3 2» برای s²+3s+2.' }
      T = combine(topo, G, H, sign)
    }
    if (!T.d.length || Math.abs(T.d[0]) < 1e-12) return { err: 'مخرج صفر شد.' }
    const poles = roots(T.d), zeros = roots(T.n), stable = poles.every(p => p[0] < -1e-9)
    const rate = Math.min(...poles.map(p => Math.abs(p[0])).filter(v => v > 1e-6), 1e9)
    const Tm = stable && isFinite(rate) ? Math.min(60, Math.max(3, 5 / rate)) : 6
    const ts = Array.from({ length: 300 }, (_, i) => (i / 299) * Tm), ys0 = stepSim(T.n, T.d, ts)
    const dc = Math.abs(T.d.at(-1)) > 1e-12 ? T.n.at(-1) / T.d.at(-1) : null
    return { graph, T, poles, zeros, stable, ts, ys: ys0 && ys0.map(y => Math.max(-50, Math.min(50, y))), dc, G, H }
  }, [s])
  const rl = useMemo(() => {
    if (topo !== 'fb' || r.err || !r.G || !r.H) return null
    const num = pmul(r.G.n, r.H.n), den = pmul(r.G.d, r.H.d)
    if (num.length > den.length) return null
    const Ks = Array.from({ length: 56 }, (_, i) => 0.02 * Math.pow(1000, i / 55)), br = rootLocus(num, den, Ks, sign), cols = ['hi', 'rose', 'green', 'violet']
    const items = br.map((b, i) => ({ kind: 'line', x: b.map(p => p[0]), y: b.map(p => p[1]), z: Ks.slice(0, b.length).map(K => Math.log10(K)), color: cols[i % 4] }))
    const now = rootLocus(num, den, [1], sign).map(b => b[0])
    items.push({ kind: 'points', x: now.map(p => p[0]), y: now.map(p => p[1]), z: now.map(() => 0), color: 'amber' })
    return items
  }, [r, topo, sign])
  const f = (label, k) => (
    <label className="blf"><span>{label}</span><input dir="ltr" value={s[k]} onChange={e => set({ [k]: e.target.value })} /></label>
  )
  return (
    <div className="pzgrid">
      <Card title="ساختار و بلوک‌ها" sub="ضرایب از بالاترین توان s">
        <Seg value={topo} onChange={v => set({ topo: v })} options={[{ value: 'direct', label: 'تحقق مستقیم' }, { value: 'series', label: 'سری' }, { value: 'parallel', label: 'موازی' }, { value: 'fb', label: 'فیدبک' }, { value: 'nested', label: 'تودرتو' }]} />
        {topo === 'nested' && (<>
          <label className="blf"><span>عبارت</span><input dir="ltr" value={s.expr} onChange={e => set({ expr: e.target.value })} /></label>
          {['G1', 'G2', 'G3', 'G4', 'G5', 'G6'].map(k => <label key={k} className="blf"><span>{k} = صورت | مخرج</span><input dir="ltr" value={(s.blocks || {})[k] || ''} onChange={e => set({ blocks: { ...s.blocks, [k]: e.target.value } })} /></label>)}
          <Chips value="" onChange={v => set(NEST[v])} options={Object.entries(NEST).map(([value, p]) => ({ value, label: p.name }))} />
          <p className="note">* سری · + موازی · − تفاضل · fb(G,H) فیدبک منفی · fbp(G,H) فیدبک مثبت</p>
        </>)}
        {topo !== 'nested' && (<>
        {f(topo === 'fb' ? 'G(s) صورت' : topo === 'direct' ? 'H(s) صورت' : 'G₁ صورت', 'g1n')}{f(topo === 'fb' ? 'G(s) مخرج' : topo === 'direct' ? 'H(s) مخرج' : 'G₁ مخرج', 'g1d')}
        {topo !== 'direct' && <>{f(topo === 'fb' ? 'H(s) صورت' : 'G₂ صورت', 'g2n')}{f(topo === 'fb' ? 'H(s) مخرج' : 'G₂ مخرج', 'g2d')}</>}
        </>)}
        {topo === 'fb' && <Seg value={String(sign)} onChange={v => set({ sign: +v })} options={[{ value: '-1', label: 'فیدبک منفی' }, { value: '1', label: 'فیدبک مثبت' }]} />}
        {r.err ? <p className="pzs" style={{ color: 'var(--rose)' }}>{r.err}</p> : (<>
          <Tex>{String.raw`T(s)=\dfrac{${polyTex(r.T.n)}}{${polyTex(r.T.d)}}`}</Tex>
          {topo === 'fb' && <Tex>{String.raw`T=\dfrac{G}{1${sign < 0 ? '+' : '-'}GH}`}</Tex>}
          <p className="pzs" style={{ color: r.stable ? 'var(--green)' : 'var(--rose)' }}>{r.stable ? 'پایدار: همه‌ی قطب‌ها در نیمه‌ی چپ' : 'ناپایدار یا مرزی: قطب در نیمه‌ی راست/روی محور jω'}</p>
          <p className="note">قطب‌ها: {r.poles.map(p => (p[1] ? `${q(p[0])}${p[1] < 0 ? '−' : '+'}${q(Math.abs(p[1]))}j` : q(p[0]))).join(' ، ') || '—'}{r.zeros.length ? ` · صفرها: ${r.zeros.map(p => (p[1] ? `${q(p[0])}${p[1] < 0 ? '−' : '+'}${q(Math.abs(p[1]))}j` : q(p[0]))).join(' ، ')}` : ''}{r.dc != null ? ` · بهره‌ی DC = ${q(r.dc)}` : ''}</p>
        </>)}
      </Card>
      <div className="pzr">
        <Card title={topo === 'direct' ? 'تحقق مستقیم (نوع II)' : 'نمودار بلوکی'} sub={topo === 'direct' ? 'انتگرال‌گیرها، ضرایب فیدبک (−aᵢ) و پیشرو (bᵢ)' : undefined}>
          <div className="bl-sc">{topo === 'nested' ? (r.graph && <BlockGraph g={r.graph} />) : topo === 'direct' ? (!r.err && <Direct num={r.G.n} den={r.G.d} />) : <Topo topo={topo} sign={sign} />}</div>
        </Card>
        {!r.err && <Card title="پاسخ پله‌ی کل سیستم" sub={r.ys ? undefined : 'تابع تبدیل نامناسب است (درجه‌ی صورت از مخرج بیشتر)'}>
          {r.ys && <AdvPlot xlabel="t (s)" ylabel="y(t)" xr={[0, r.ts.at(-1)]} layers={[{ x: r.ts, y: r.ys, color: 'green', kind: 'area', label: 'y(t)' }]} hlines={r.stable && r.dc != null ? [{ y: r.dc, label: 'مقدار نهایی' }] : []} resetKey={topo + r.stable} height={230} />}
        </Card>}
        {rl && <Card title="مکان هندسی ریشه‌ها (سه‌بعدی)" sub="قطب‌های حلقه‌ی بسته وقتی بهره‌ی مسیر مستقیم K از ۰٫۰۲ تا ۲۰ می‌رود؛ عمق = log₁₀K ، نقطه‌های زرد = K=1 (حالت فعلی). عبور شاخه از محور jω یعنی ناپایدار شدن"><Chart3D items={rl} labels={{ x: 'Re(s)', y: 'Im(s)', z: 'log₁₀K' }} height={440} /></Card>}
      </div>
    </div>
  )
}
