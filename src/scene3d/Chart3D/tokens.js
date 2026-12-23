import * as THREE from 'three'
import { cssColor } from '../stage/index.js'

export const TOKENS = new Set(['hi', 'amber', 'rose', 'green', 'violet', 'txt', 't3'])

export const CMAPS = {
  viridis: ['#440154', '#3b528b', '#21908d', '#5dc863', '#fde725'],
  plasma: ['#0d0887', '#6a00a8', '#b12a90', '#e16462', '#fca636', '#f0f921'],
  turbo: ['#30123b', '#4662d7', '#36aaf9', '#1ae4b6', '#72fe5e', '#c7ef34', '#faba39', '#f66b19', '#ca2a04', '#7a0403'],
  coolwarm: ['#3b4cc0', '#8db0fe', '#dddddd', '#f4987a', '#b40426'],
  ice: ['#0a1f44', '#1565c0', '#4fc3f7', '#e1f5fe', '#ffffff']
}

export const CMAP_OPTIONS = [
  { value: 'viridis', label: 'Viridis' },
  { value: 'plasma', label: 'Plasma' },
  { value: 'turbo', label: 'Turbo' },
  { value: 'coolwarm', label: 'Coolwarm' },
  { value: 'ice', label: 'Ice' }
]

export function makeRamp(name) {
  const stops = (CMAPS[name] || CMAPS.viridis).map(c => new THREE.Color(c))
  return v => {
    const x = Math.min(0.9999, Math.max(0, v)) * (stops.length - 1)
    const i = Math.floor(x)
    return stops[i].clone().lerp(stops[i + 1], x - i)
  }
}

export function colorOf(el, name) {
  if (TOKENS.has(name)) return cssColor(el, name)
  try {
    return new THREE.Color(name)
  } catch {
    return cssColor(el, 'hi')
  }
}

export function bounds(items) {
  const b = { x: [Infinity, -Infinity], y: [Infinity, -Infinity], z: [Infinity, -Infinity] }
  const take = (k, arr) => {
    for (const v of arr) {
      if (v === null || v === undefined) continue
      b[k][0] = Math.min(b[k][0], v)
      b[k][1] = Math.max(b[k][1], v)
    }
  }
  for (const it of items) {
    take('x', it.x)
    take('y', it.y)
    if (it.kind === 'surf') for (const row of it.z) take('z', row)
    else take('z', it.z)
  }
  for (const k of ['x', 'y', 'z']) {
    if (!Number.isFinite(b[k][0])) b[k] = [0, 1]
    if (b[k][1] - b[k][0] < 1e-12) b[k] = [b[k][0] - 0.5, b[k][1] + 0.5]
  }
  return b
}

export const fmt = v =>
  Math.abs(v) >= 1e4 || (v !== 0 && Math.abs(v) < 1e-2) ? v.toExponential(1) : String(+v.toFixed(2))

export function contourSegments(grid, nxg, nyg, levels, W, nxf, nzf) {
  const out = []
  const P = (i, j) => [nxf(i), nzf(j)]
  for (const lv of levels) {
    const pos = []
    for (let j = 0; j < nyg - 1; j++) {
      for (let i = 0; i < nxg - 1; i++) {
        const v = [grid[j][i], grid[j][i + 1], grid[j + 1][i + 1], grid[j + 1][i]]
        const c = [
          [i, j],
          [i + 1, j],
          [i + 1, j + 1],
          [i, j + 1]
        ]
        const pts = []
        for (let e = 0; e < 4; e++) {
          const a = v[e]
          const b2 = v[(e + 1) % 4]
          if ((a - lv) * (b2 - lv) < 0) {
            const t = (lv - a) / (b2 - a)
            const A = c[e]
            const B = c[(e + 1) % 4]
            pts.push(P(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t))
          }
        }
        if (pts.length >= 2) pos.push(pts[0], pts[1])
        if (pts.length === 4) pos.push(pts[2], pts[3])
      }
    }
    out.push({ lv, pos })
  }
  return out
}
