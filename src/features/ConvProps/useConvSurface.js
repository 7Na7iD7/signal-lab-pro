import { useMemo } from 'react'
import { ftSig } from '../../engine/ft.js'

const lin = (a, b, n) => Array.from({ length: n }, (_, i) => a + ((b - a) * i) / (n - 1))
// x(τ)·h(t−τ) over a grid, plus the slice at t₀.
export function useConvSurface(sx, sh, W, t0) {
  return useMemo(() => {
    const taus = lin(-3, 5, 81),
      ts = lin(-3, 5, 61),
      dtau = taus[1] - taus[0],
      x = u => ftSig(sx, W, u),
      h = u => ftSig(sh, W, u)
    const prod = t => taus.map(u => x(u) * h(t - u)),
      area = t => prod(t).reduce((a, v) => a + v, 0) * dtau
    return {
      taus,
      ts,
      z: ts.map(prod),
      cur: prod(t0),
      y: ts.map(area),
      yt0: area(t0),
      xs: taus.map(x),
      hs: taus.map(u => h(t0 - u))
    }
  }, [sx, sh, W, t0])
}
