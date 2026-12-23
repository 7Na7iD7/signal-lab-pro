import * as THREE from 'three'
import { cssColor } from '../stage/index.js'
import { LEN, WALL, addRoom } from './room.js'
import { addCurves } from './curves.js'
import { addCursor } from './cursor.js'

export function buildHelix(el, curves, labels) {
  const g = new THREE.Group()
  const cHi = cssColor(el, 'hi')
  let tMin = Infinity
  let tMax = -Infinity
  let R = 1e-9
  for (const c of curves) {
    tMin = Math.min(tMin, c.t[0])
    tMax = Math.max(tMax, c.t[c.t.length - 1])
    for (let i = 0; i < c.t.length; i++) R = Math.max(R, Math.abs(c.re[i]), Math.abs(c.im[i]))
  }
  const sx = LEN / (tMax - tMin)
  const sc = (WALL * 0.88) / R
  const X = t => (t - tMin) * sx - LEN / 2
  addRoom(g, { labels, cAxis: cssColor(el, 'axis'), cGrid: cssColor(el, 'grid'), cT3: cssColor(el, 't3') })
  const first = addCurves(g, el, curves, { X, sc })
  return { group: g, live: first ? addCursor(g, first, cHi) : {} }
}
