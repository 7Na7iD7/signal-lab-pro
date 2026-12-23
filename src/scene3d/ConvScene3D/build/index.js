import * as THREE from 'three'
import { cssColor } from '../../stage/index.js'
import { SIZE, H } from './size.js'
import { addFrame } from './frame.js'
import { addBars } from './bars.js'
import { addSurface } from './surface.js'

export function buildConvolution(el, data) {
  const g = new THREE.Group()
  const colors = {
    cHi: cssColor(el, 'hi'),
    cRose: cssColor(el, 'rose'),
    cAmber: cssColor(el, 'amber'),
    cAxis: cssColor(el, 'axis'),
    cGrid: cssColor(el, 'grid'),
    cT3: cssColor(el, 't3')
  }

  const { tau, t, z, y, mode } = data
  const n = tau.length
  let zmax = 1e-9
  for (const row of z) for (let i = 0; i < n; i++) zmax = Math.max(zmax, Math.abs(row[i]))
  let ymax = 1e-9
  for (const v of y) ymax = Math.max(ymax, Math.abs(v))
  const hs = H / zmax
  const hy = H / ymax
  const lo = tau[0]
  const hi = tau[n - 1]
  const X = v => ((v - lo) / (hi - lo) - 0.5) * SIZE
  const Z = v => ((v - t[0]) / (t[t.length - 1] - t[0]) - 0.5) * SIZE

  const ctx = { t, y, z, n, tau, mode, X, Z, hs, hy, zmax, colors }
  ctx.parts = addFrame(g, ctx)
  const update = mode === 'dt' ? addBars(g, ctx) : addSurface(g, ctx)
  return { group: g, update }
}
