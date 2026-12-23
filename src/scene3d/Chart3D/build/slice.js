import * as THREE from 'three'
import { line } from '../../stage/index.js'

// Movable cutting plane along the depth axis.
export function addSlice(g, L, it, { xi, yi, grid }, { nx, ny, nz, W, Hh, cAmber }) {
  const sliceGroup = new THREE.Group()
  const plane = new THREE.Mesh(
    new THREE.PlaneGeometry(W, Hh),
    new THREE.MeshBasicMaterial({
      color: cAmber,
      transparent: true,
      opacity: 0.12,
      side: THREE.DoubleSide,
      depthWrite: false
    })
  )
  plane.position.y = Hh / 2
  const cut = line(THREE, [new THREE.Vector3(), new THREE.Vector3()], cAmber, 1)
  sliceGroup.add(plane, cut)
  sliceGroup.visible = false
  g.add(sliceGroup)
  L.updateSlice = f => {
    if (f <= 0) {
      sliceGroup.visible = false
      return
    }
    const r = Math.min(yi.length - 1, Math.round(f * (yi.length - 1)))
    const zz = nz(it.y[yi[r]])
    plane.position.z = zz
    const pts = []
    for (let c = 0; c < xi.length; c++) pts.push(new THREE.Vector3(nx(it.x[xi[c]]), ny(grid[r][c]) + 0.02, zz))
    cut.geometry.setFromPoints(pts)
    sliceGroup.visible = true
    L.sliceY = it.y[yi[r]]
  }
}
