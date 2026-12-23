import { useMemo } from 'react'
import {
  buildWave,
  coefficients,
  synthesize,
  powerParseval,
  gibbsOvershoot,
  applyFilter
} from '../../../engine/fourier.js'
import { KMAX } from '../limits.js'

// Wave, coefficients, filtered output and time-domain approximations.
export function useSeriesModel(f, fp) {
  const W = useMemo(() => buildWave(f), [f.wave, f.T, f.params, f.src])
  const coefs = useMemo(() => coefficients(W.f, W.T, KMAX, 2048), [W])
  const out = useMemo(
    () => (f.filter === 'none' ? null : applyFilter(coefs, W.T, f.filter, fp)),
    [coefs, W, f.filter, fp]
  )

  const ts = useMemo(() => Array.from({ length: 721 }, (_, i) => (2 * W.T * i) / 720 - W.T * 0.5), [W.T])
  const truth = useMemo(() => ts.map(W.f), [ts, W])
  const approx = useMemo(() => synthesize(coefs, f.N, W.T, ts), [coefs, f.N, W.T, ts])
  const approxOut = useMemo(() => (out ? synthesize(out, f.N, W.T, ts) : null), [out, f.N, W.T, ts])

  const pv = useMemo(() => powerParseval(coefs, f.N), [coefs, f.N])
  const gibbs = useMemo(() => gibbsOvershoot(coefs, f.N, W.f, W.T), [coefs, f.N, W])
  return { W, coefs, out, ts, truth, approx, approxOut, pv, gibbs }
}
