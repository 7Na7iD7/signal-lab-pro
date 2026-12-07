import { useEffect, useRef, useState } from 'react'
import { useLab } from '../app/store.js'
import { Card, Chips } from '../components/ui.jsx'
import { expand, dcGain, freqResponse, stepResponse, isStable } from '../engine/polezero.js'

const W = 600, H = 460, OX = 450, OY = H / 2, S = 50
const toPx = (re, im) => [OX + re * S, OY - im * S]
const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim()

function plot(cv, ys, xr, yr, color, label) {
  const c = cv.getContext('2d'), w = cv.width, h = cv.height
  c.clearRect(0, 0, w, h)
  c.strokeStyle = css('--grid'); c.lineWidth = 1
  c.strokeRect(0.5, 0.5, w - 1, h - 1)
  const y0 = h - ((0 - yr[0]) / (yr[1] - yr[0])) * h
  c.strokeStyle = css('--axis'); c.beginPath(); c.moveTo(0, y0); c.lineTo(w, y0); c.stroke()
  c.strokeStyle = color; c.lineWidth = 2; c.beginPath()
  ys.forEach((y, i) => {
    const v = Math.max(yr[0], Math.min(yr[1], y))
    const px = (i / (ys.length - 1)) * w, py = h - ((v - yr[0]) / (yr[1] - yr[0])) * h
    i ? c.lineTo(px, py) : c.moveTo(px, py)
  })
  c.stroke()
  c.fillStyle = css('--t2'); c.font = '12px Vazirmatn, sans-serif'; c.fillText(label, 8, 16)
}

export default function PoleZeroLab() {
  const pz = useLab(s => s.pz)
  const patch = useLab(s => s.patch)
  const [mode, setMode] = useState('move')
  const sp = useRef(), fr = useRef(), st = useRef(), drag = useRef(null)
  const poles = expand(pz.poles), zeros = expand(pz.zeros)
  const k = dcGain(poles, zeros)

  useEffect(() => {
    const ws = Array.from({ length: 240 }, (_, i) => (i / 239) * 12)
    const ts = Array.from({ length: 240 }, (_, i) => (i / 239) * 8)
    const mag = freqResponse(poles, zeros, k, ws).map(r => r.mag)
    plot(fr.current, mag, [0, 12], [0, Math.max(1.2, Math.min(6, Math.max(...mag) * 1.1))], css('--amber'), '|H(jω)|  ·  ω از ۰ تا ۱۲')
    plot(st.current, stepResponse(poles, zeros, k, ts), [0, 8], [-1, 3], css('--green'), 'پاسخ پله  ·  t از ۰ تا ۸')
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
        <canvas ref={sp} width={W} height={H} className="pzc" onPointerDown={down} onPointerMove={move} onPointerUp={() => (drag.current = null)} onPointerLeave={() => (drag.current = null)} />
        <p className="pzs" style={{ color: isStable(poles) ? 'var(--green)' : 'var(--rose)' }}>{isStable(poles) ? 'سیستم پایدار است (همه‌ی قطب‌ها در نیمه‌ی چپ)' : 'سیستم ناپایدار است (قطب در نیمه‌ی راست یا روی محور)'}</p>
      </Card>
      <div className="pzr">
        <Card title="پاسخ فرکانسی"><canvas ref={fr} width={560} height={210} className="pzc" /></Card>
        <Card title="پاسخ پله"><canvas ref={st} width={560} height={210} className="pzc" /></Card>
      </div>
    </div>
  )
}
