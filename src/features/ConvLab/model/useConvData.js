import { useMemo } from 'react'
import { convSeriesDT, convCT, convFramesDT, convFrameCT, product3D } from '../../../engine/convolution.js'

// Full output, the current frame, the closed-form check and the 3D data.
export function useConvData({ lo, hi, S, dt, c }) {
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
    else full.t.forEach((t, i) => t >= lo && t <= hi && (worst = Math.max(worst, Math.abs(full.y[i] - S.closed.f(t)))))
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
  return { full, frame, check, data3d, cursorIndex }
}
