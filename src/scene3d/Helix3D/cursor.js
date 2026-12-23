import * as THREE from 'three'
import { line } from '../stage/index.js'

// The moving dot and its projections onto the wall and floor.
export function addCursor(g, first, cHi) {
  const mark = new THREE.Mesh(new THREE.SphereGeometry(0.16, 20, 20), new THREE.MeshBasicMaterial({ color: 0xffffff }))
  const wallLine = line(THREE, [new THREE.Vector3(), new THREE.Vector3()], cHi, 0.6)
  const floorLine = line(THREE, [new THREE.Vector3(), new THREE.Vector3()], cHi, 0.35)
  const wallDot = new THREE.Mesh(
    new THREE.SphereGeometry(0.1, 14, 14),
    new THREE.MeshBasicMaterial({ color: first.color })
  )
  const floorDot = new THREE.Mesh(
    new THREE.SphereGeometry(0.08, 14, 14),
    new THREE.MeshBasicMaterial({ color: first.color })
  )
  g.add(mark, wallLine, floorLine, wallDot, floorDot)
  return {
    mark,
    wallLine,
    floorLine,
    wallDot,
    floorDot,
    pts: first.main.map((p, i) => ({ main: p, wall: first.wall[i], floor: first.floor[i] }))
  }
}
export function moveCursor(lv, t) {
  if (!lv.pts || !lv.mark) return
  const i = Math.floor(((t * 0.18) % 1) * (lv.pts.length - 1))
  const p = lv.pts[i]
  lv.mark.position.copy(p.main)
  lv.wallLine.geometry.setFromPoints([p.main, p.wall])
  lv.floorLine.geometry.setFromPoints([p.main, p.floor])
  lv.wallDot.position.copy(p.wall)
  lv.floorDot.position.copy(p.floor)
}
