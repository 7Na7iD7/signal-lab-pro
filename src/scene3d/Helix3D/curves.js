import * as THREE from 'three'
import { cssColor, line } from '../stage/index.js'
import { WALL } from './room.js'

// Draws every curve and its projections; returns the points of the first one.
export function addCurves(g, el, curves, { X, sc }) {
  let first = null
  for (const c of curves) {
    const color = cssColor(el, c.color || 'hi')
    const step = Math.max(1, Math.floor(c.t.length / 700))
    const main = []
    const wallP = []
    const floorP = []
    for (let i = 0; i < c.t.length; i += step) {
      const x = X(c.t[i])
      main.push(new THREE.Vector3(x, c.re[i] * sc, c.im[i] * sc))
      wallP.push(new THREE.Vector3(x, c.re[i] * sc, -WALL))
      floorP.push(new THREE.Vector3(x, -WALL, c.im[i] * sc))
    }
    if (!first) first = { main, wall: wallP, floor: floorP, color }
    if (c.ghost) {
      g.add(line(THREE, main, color, 0.55))
      continue
    }
    const curve = new THREE.CatmullRomCurve3(main)
    const tube = new THREE.Mesh(
      new THREE.TubeGeometry(curve, Math.min(900, main.length * 2), c.radius || 0.045, 7, false),
      new THREE.MeshStandardMaterial({
        color,
        roughness: 0.35,
        metalness: 0.2,
        emissive: color,
        emissiveIntensity: 0.25
      })
    )
    g.add(tube)
    g.add(line(THREE, wallP, color, 0.95))
    g.add(line(THREE, floorP, color, 0.5))
  }
  return first
}
