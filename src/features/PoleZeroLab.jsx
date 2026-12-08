import { useEffect, useMemo, useRef, useState } from 'react'
import { useLab } from '../app/store.js'
import { Card, Chips } from '../components/ui.jsx'
import Tex from '../components/Tex.jsx'
import AdvPlot from '../components/AdvPlot.jsx'
import { expand, dcGain, freqResponse, stepResponse, isStable, unwrap, stepMetrics, Hs } from '../engine/polezero.js'

const W = 600, H = 460, OX = 450, OY = H / 2, S = 50
const toPx = (re, im) => [OX + re * S, OY - im * S]
const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim()

export default function PoleZeroLab() {
  const pz = useLab(s => s.pz)
  const patch = useLab(s => s.patch)
  const [mode, setMode] = useState('move')
  const sp = useRef(), drag = useRef(null)
  const poles = expand(pz.poles), zeros = expand(pz.zeros)
  const k = dcGain(poles, zeros)

  const an = useMemo(() => {
    const ws = Array.from({ length: 300 }, (_, i) => 10 ** (-1 + (3 * i) / 299))
    const fr = freqResponse(poles, zeros, k, ws), db = fr.map(r => 20 * Math.log10(Math.max(r.mag, 1e-6)))
    const ph = unwrap(fr.map(r => r.phase)).map(v => (v * 180) / Math.PI), stable = isStable(poles)
    const rate = Math.min(...poles.map(q => -q[0])), Tm = stable ? Math.min(40, Math.max(5, 5 / Math.max(rate, 0.05))) : 4
    const ts = Array.from({ length: 400 }, (_, i) => (i / 399) * Tm), ys = stepResponse(poles, zeros, k, ts).map(y => Math.max(-6, Math.min(6, y)))
    const fin = Hs(poles, zeros, k, [0, 0])[0], m = stable ? stepMetrics(ys, ts, fin) : null
    const bi = db.findIndex(v => v < -3), pk = db.indexOf(Math.max(...db))
    return { ws, db, ph, ts, ys, m, fin, stable, bw: bi > 0 ? ws[bi] : null, peak: db[pk] > 0.5 ? { w: ws[pk], v: db[pk] } : null }
  }, [pz, k])
  const cp = poles.find(q => q[1] > 0.01), zeta = cp ? -cp[0] / Math.hypot(cp[0], cp[1]) : null
  const dMin = Math.max(-80, Math.min(...an.db) - 5), dMax = Math.max(...an.db) + 8
  useEffect(() => {
    const c = sp.current.getContext('2d')
    c.clearRect(0, 0, W, H)
    c.fillStyle = isStable(poles) ? 'rgba(98,220,140,.07)' : 'rgba(248,127,153,.07)'
    c.fillRect(0, 0, OX, H)
    c.strokeStyle = css('--axis'); c.lineWidth = 1
    c.beginPath(); c.moveTo(0, OY); c.lineTo(W, OY); c.moveTo(OX, 0); c.lineTo(OX, H); c.stroke()
    c.fillStyle = css('--t3'); c.font = '12px Vazirmatn, sans-serif'; c.fillText('σ', W - 14, OY - 6); c.fillText('jω', OX + 6, 14)
    const mark = (p, cross) => {
      const [x, y] = toPx(p[0], p[1]); c.lineWidth = 2.5
      if (cross) { c.strokeStyle = css('--rose'); c.beginPath(); c.moveTo(x - 7, y - 7); c.lineTo(x + 7, y + 7); c.moveTo(x + 7, y - 7); c.lineTo(x - 7, y + 7); c.stroke() }
      else { c.strokeStyle = css('--hi'); c.beginPath(); c.arc(x, y, 7, 0, 7); c.stroke() }
    }
    poles.forEach(p => mark(p, true)); zeros.forEach(p => mark(p, false))
  }, [pz, k])

  const pos = e => {
    const r = sp.current.getBoundingClientRect()
    const x = ((e.clientX - r.left) / r.width) * W, y = ((e.clientY - r.top) / r.height) * H
    const re = Math.round(((x - OX) / S) * 20) / 20
    let im = Math.abs(Math.round(((OY - y) / S) * 20) / 20)
    if (im < 0.15) im = 0
    return { re, im }
  }
  const down = e => {
    const q = pos(e)
    for (const key of ['poles', 'zeros']) {
      const i = pz[key].findIndex(p => Math.hypot(p.re - q.re, p.im - q.im) < 0.3)
      if (i >= 0) {
        if (mode === 'del') patch('pz', { [key]: pz[key].filter((_, j) => j !== i) })
        else drag.current = { key, i }
        return
      }
    }
    if (mode === 'pole' || mode === 'zero') {
      const key = mode === 'pole' ? 'poles' : 'zeros'
      patch('pz', { [key]: [...pz[key], q] })
    }
  }
  const move = e => {
    const d = drag.current
    if (!d) return
    const q = pos(e)
    patch('pz', { [d.key]: pz[d.key].map((p, j) => (j === d.i ? q : p)) })
  }

  return (
    <div className="pzgrid">
      <Card title="صفحه‌ی s" sub="قطب = ×  ·  صفر = ○  ·  سمت چپ پایدار">
        <Chips value={mode} onChange={setMode} options={[{ value: 'move', label: 'کشیدن' }, { value: 'pole', label: '+ قطب' }, { value: 'zero', label: '+ صفر' }, { value: 'del', label: 'حذف' }]} />
        <Tex>{String.raw`H(s)=K\,\frac{\prod_i (s-z_i)}{\prod_i (s-p_i)},\qquad y_{step}(t)=H(0)+\sum_i r_i e^{p_i t}`}</Tex>
        <canvas ref={sp} width={W} height={H} className="pzc" onPointerDown={down} onPointerMove={move} onPointerUp={() => (drag.current = null)} onPointerLeave={() => (drag.current = null)} />
        <p className="pzs" style={{ color: isStable(poles) ? 'var(--green)' : 'var(--rose)' }}>{isStable(poles) ? 'سیستم پایدار است (همه‌ی قطب‌ها در نیمه‌ی چپ)' + (zeta != null ? ` · ζ=${zeta.toFixed(2)}، ωn=${Math.hypot(cp[0], cp[1]).toFixed(2)}` : '') : 'سیستم ناپایدار است (قطب در نیمه‌ی راست یا روی محور)'}</p>
      </Card>
      <div className="pzr">
        <Card title="پاسخ فرکانسی (Bode)">
          <AdvPlot title="اندازه" ylabel="dB" xlabel="ω (rad/s)" logx xr={[0.1, 100]} yr={[dMin, dMax]} layers={[{ x: an.ws, y: an.db, color: '--amber', kind: 'area', label: '|H(jω)|' }]} hlines={[{ y: -3, label: '−3 dB' }]} vlines={an.bw ? [{ x: an.bw, label: `ω_bw≈${an.bw.toFixed(2)}` }] : []} marks={an.peak ? [{ x: an.peak.w, y: an.peak.v, label: `تشدید ${an.peak.v.toFixed(1)} dB` }] : []} resetKey="bm" height={210} />
          <AdvPlot title="فاز" ylabel="درجه" xlabel="ω (rad/s)" logx xr={[0.1, 100]} yr={[Math.min(...an.ph) - 15, Math.max(...an.ph) + 15]} layers={[{ x: an.ws, y: an.ph, color: '--hi', label: '∠H(jω)' }]} hlines={[{ y: -180, label: '−180°' }]} resetKey="bp" height={190} />
        </Card>
        <Card title="پاسخ پله" sub={an.m ? `فراجهش ${an.m.overshoot.toFixed(1)}٪ · صعود ${an.m.rise?.toFixed(2) ?? '—'} s · نشست ۲٪ ${an.m.settle.toFixed(2)} s` : 'ناپایدار: پاسخ بدون کران رشد می‌کند'}>
          <AdvPlot xlabel="t (s)" ylabel="y(t)" xr={[0, an.ts.at(-1)]} yr={[Math.min(0, ...an.ys) - 0.2, Math.max(1.2, ...an.ys) + 0.2]} layers={[{ x: an.ts, y: an.ys, color: '--green', kind: 'area', label: 'y(t)' }]} hlines={an.stable ? [{ y: an.fin, label: 'مقدار نهایی' }, { y: an.fin * 1.02 }, { y: an.fin * 0.98 }] : []} vlines={an.m ? [{ x: an.m.settle, label: 't_s' }] : []} marks={an.m && an.m.overshoot > 0.5 ? [{ x: an.m.peakT, y: an.m.peak, label: `${an.m.overshoot.toFixed(0)}%` }] : []} resetKey={String(an.stable)} height={230} />
        </Card>
      </div>
    </div>
  )
}
