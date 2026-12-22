import { useEffect } from 'react'
import { useLab } from '../../app/store.js'
import { useMemo } from 'react'
import { convSeriesDT } from '../../engine/convolution.js'
import { convCT } from '../../engine/convolution.js'
import { convFramesDT } from '../../engine/convolution.js'
import { convFrameCT } from '../../engine/convolution.js'
import { product3D } from '../../engine/convolution.js'
import { DT_PRESETS } from '../../engine/convolution.js'
import { CT_PRESETS } from '../../engine/convolution.js'
import { defaults } from './defaults.jsx'
export default function useConvLab1({ lo, hi, S, dt, c, set }) {
  useEffect(() => {
    const onKey = e => {
      if (e.code !== 'Space' || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return
      if (useLab.getState().tab !== 'conv') return
      e.preventDefault()
      useLab.getState().patch('conv', { playing: !useLab.getState().conv.playing })
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])
  const kLo = lo - 20
  const kHi = hi + 20
  const full = useMemo(() => {
    if (S.error) return null
    if (dt) return convSeriesDT(S.fx, S.fh, lo, hi, kLo, kHi)
    return convCT(S.sx, S.sh, lo - 1, hi + 1, 0.01)
  }, [S, dt, lo, hi])
  const frame = useMemo(() => {
    if (S.error) return null
    if (dt) return convFramesDT(S.fx, S.fh, Math.round(c.n), lo - 2, hi + 2)
    return convFrameCT(S.sx, S.sh, c.t, lo - 1, hi + 1, 900)
  }, [S, dt, c.n, c.t, lo, hi])
  const check = useMemo(() => {
    if (!S.closed || !full) return null
    let worst = 0
    if (dt) full.n.forEach((n, i) => (worst = Math.max(worst, Math.abs(full.y[i] - S.closed.f(n)))))
    else full.t.forEach((t, i) => (t >= lo && t <= hi && (worst = Math.max(worst, Math.abs(full.y[i] - S.closed.f(t))))))
    return worst
  }, [S, full, dt, lo, hi])
  const data3d = useMemo(() => {
    if (S.error || !c.show3d) return null
    if (dt) {
      const ks = []
      for (let k = lo; k <= hi; k++) ks.push(k)
      const z = ks.map(n => Float32Array.from(ks.map(k => S.fx(k) * S.fh(n - k))))
      const y = z.map(row => row.reduce((s, v) => s + v, 0))
      return { mode: 'dt', tau: ks, t: ks, z, y }
    }
    const N = 72
    const p = product3D(S.sx, S.sh, lo, hi, N)
    const dtau = (hi - lo) / (N - 1)
    const y = p.z.map(row => {
      let s = 0
      for (let i = 0; i < N; i++) s += row[i]
      return s * dtau
    })
    return { mode: 'ct', tau: p.tau, t: p.t, z: p.z, y }
  }, [S, c.show3d, dt, lo, hi])
  const cursorIndex = dt ? Math.round(c.n) - lo : ((c.t - lo) / (hi - lo)) * 71
  const plotA = useMemo(() => {
    if (!frame) return []
    if (dt) {
      return [
        { kind: 'stem', x: frame.k, y: frame.x, color: 'hi', label: 'x[k]' },
        { kind: 'stem', x: frame.k, y: frame.h, color: 'amber', hollow: true, label: `h[${Math.round(c.n)}−k]` }
      ]
    }
    return [
      { kind: 'line', x: frame.tau, y: frame.x, color: 'hi', width: 2.2, label: 'x(τ)' },
      { kind: 'line', x: frame.tau, y: frame.h, color: 'amber', width: 2.2, label: 'h(t−τ)' },
      ...(S.sx.impulses.length ? [{ kind: 'impulse', x: S.sx.impulses.map(i => i.t), y: S.sx.impulses.map(i => i.w), color: 'hi' }] : [])
    ]
  }, [frame, dt, c.n, S])
  const plotB = useMemo(() => {
    if (!frame) return []
    if (dt) return [{ kind: 'stem', x: frame.k, y: frame.prod, color: 'green', label: 'x[k]·h[n−k]' }]
    return [
      { kind: 'area', x: frame.tau, y: frame.prod, color: 'green', alpha: 0.35 },
      { kind: 'line', x: frame.tau, y: frame.prod, color: 'green', width: 2, label: 'x(τ)h(t−τ)' }
    ]
  }, [frame, dt])
  const plotC = useMemo(() => {
    if (!full) return []
    if (dt) {
      const n = Math.round(c.n)
      const past = { x: [], y: [] }
      const fut = { x: [], y: [] }
      full.n.forEach((v, i) => {
        const tgt = v <= n ? past : fut
        tgt.x.push(v)
        tgt.y.push(full.y[i])
      })
      const out = [
        { kind: 'stem', x: fut.x, y: fut.y, color: 't3', alpha: 0.35 },
        { kind: 'stem', x: past.x, y: past.y, color: 'rose', label: 'y[n]' }
      ]
      if (S.closed) out.push({ kind: 'dots', x: full.n, y: full.n.map(S.closed.f), color: 'amber', r: 2, label: 'فرمول بسته' })
      return out
    }
    const idx = full.t.findIndex(t => t >= c.t)
    const cut = idx < 0 ? full.t.length : idx
    const out = [
      { kind: 'line', x: full.t, y: full.y, color: 't3', alpha: 0.35, width: 1.6 },
      { kind: 'line', x: full.t.slice(0, cut), y: full.y.slice(0, cut), color: 'rose', width: 2.6, label: 'y(t)' }
    ]
    if (S.closed) {
      const xs = full.t.filter((_, i) => i % 6 === 0)
      out.push({ kind: 'line', x: xs, y: xs.map(S.closed.f), color: 'amber', dash: [5, 5], width: 1.6, label: 'فرمول بسته' })
    }
    if (full.impulses.length) out.push({ kind: 'impulse', x: full.impulses.map(i => i.t), y: full.impulses.map(i => i.w), color: 'rose' })
    return out
  }, [full, dt, c.n, c.t, S])
  const terms = useMemo(() => {
    if (!dt || !frame) return null
    const t = []
    frame.k.forEach((k, i) => {
      if (Math.abs(frame.prod[i]) > 1e-12) t.push({ k, a: frame.x[i], b: frame.h[i], p: frame.prod[i] })
    })
    return t
  }, [frame, dt])
  const activePiece = S.closed && S.closed.piece ? S.closed.piece(dt ? Math.round(c.n) : c.t) : -1
  const yNow = frame ? (dt ? frame.sum : frame.area) : 0
  const switchMode = m => {
    const l = m === 'dt' ? DT_PRESETS : CT_PRESETS
    set({
      mode: m,
      preset: l[0].id,
      params: defaults(l[0]),
      playing: false,
      custom: false,
      n: 3,
      t: 2,
      cx: m === 'dt' ? 'u(n) - u(n-4)' : 'u(t) - u(t-2)',
      ch: m === 'dt' ? '0.8^n * u(n)' : 'exp(-t) * u(t)'
    })
  }
  return { frame, check, data3d, cursorIndex, plotA, plotB, plotC, terms, activePiece, yNow, switchMode }
}
