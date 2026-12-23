import * as THREE from 'three'
import { cssColor } from '../../stage/index.js'
import { bounds } from '../tokens.js'
import { addFrame } from './frame.js'
import { addSurface } from './surface.js'
import { addContours } from './contours.js'
import { addSlice } from './slice.js'
import { addSeries } from './series.js'

// Turns the chart items into a three.js group plus the handles used for interaction.
export function buildChart({ el, items, labels, ramp, wire, contours }) {
  const g = new THREE.Group()
  const cAxis = cssColor(el, 'axis')
  const cGrid = cssColor(el, 'grid')
  const cT3 = cssColor(el, 't3')
  const cAmber = cssColor(el, 'amber')
  const W = 8
  const Hh = 5
  const b = bounds(items)
  const nx = v => ((v - b.x[0]) / (b.x[1] - b.x[0])) * W - W / 2
  const nz = v => ((v - b.y[0]) / (b.y[1] - b.y[0])) * W - W / 2
  const ny = v => ((v - b.z[0]) / (b.z[1] - b.z[0])) * Hh
  const L = { surfMeshes: [], reveals: [] }
  L.toData = p => ({
    x: b.x[0] + ((p.x + W / 2) / W) * (b.x[1] - b.x[0]),
    y: b.y[0] + ((p.z + W / 2) / W) * (b.y[1] - b.y[0]),
    z: b.z[0] + (p.y / Hh) * (b.z[1] - b.z[0])
  })

  const ctx = { el, b, nx, ny, nz, W, Hh, labels, ramp, wire, cAxis, cGrid, cT3, cAmber }
  addFrame(g, L, ctx)
  for (const it of items) {
    if (it.kind !== 'surf') {
      addSeries(g, L, it, ctx)
      continue
    }
    const sampled = addSurface(g, L, it, ctx)
    if (!sampled) continue
    if (contours) addContours(g, it, sampled, ctx)
    addSlice(g, L, it, sampled, ctx)
  }
  L.reveal = f => L.reveals.forEach(r => r(f))
  return { group: g, live: L }
}
