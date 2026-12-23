import { useMemo } from 'react'

// Series for the input, product and output plots.
export function useConvPlots({ full, frame, dt, c, S }) {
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
      ...(S.sx.impulses.length
        ? [{ kind: 'impulse', x: S.sx.impulses.map(i => i.t), y: S.sx.impulses.map(i => i.w), color: 'hi' }]
        : [])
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
      if (S.closed)
        out.push({ kind: 'dots', x: full.n, y: full.n.map(S.closed.f), color: 'amber', r: 2, label: 'فرمول بسته' })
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
      out.push({
        kind: 'line',
        x: xs,
        y: xs.map(S.closed.f),
        color: 'amber',
        dash: [5, 5],
        width: 1.6,
        label: 'فرمول بسته'
      })
    }
    if (full.impulses.length)
      out.push({ kind: 'impulse', x: full.impulses.map(i => i.t), y: full.impulses.map(i => i.w), color: 'rose' })
    return out
  }, [full, dt, c.n, c.t, S])
  return { plotA, plotB, plotC }
}
