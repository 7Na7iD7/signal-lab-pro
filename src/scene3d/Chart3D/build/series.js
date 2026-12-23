import * as THREE from 'three'
import { line } from '../../stage/index.js'
import { colorOf } from '../tokens.js'

// Point clouds and 3D lines (with floor shadow, tube and animated head).
export function addSeries(g, L, it, { el, nx, ny, nz }) {
  const pts = []
  for (let i = 0; i < it.x.length; i++) {
    if (it.x[i] === null || it.y[i] === null || it.z[i] === null) continue
    pts.push(new THREE.Vector3(nx(it.x[i]), ny(it.z[i]), nz(it.y[i])))
  }
  const color = colorOf(el, it.color)
  if (it.kind === 'points') {
    const geo = new THREE.BufferGeometry().setFromPoints(pts)
    g.add(new THREE.Points(geo, new THREE.PointsMaterial({ color, size: 0.14, sizeAttenuation: true })))
  } else if (pts.length > 1) {
    const ln = line(THREE, pts, color, 1)
    g.add(ln)
    const shadow = line(
      THREE,
      pts.map(p => new THREE.Vector3(p.x, 0.01, p.z)),
      color,
      0.35
    )
    g.add(shadow)
    let tube = null
    if (pts.length < 2500) {
      tube = new THREE.Mesh(
        new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), Math.min(2400, pts.length * 2), 0.035, 6, false),
        new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.4, roughness: 0.35 })
      )
      g.add(tube)
    }
    const head = new THREE.Mesh(
      new THREE.SphereGeometry(0.13, 16, 16),
      new THREE.MeshBasicMaterial({ color: 0xffffff })
    )
    head.visible = false
    g.add(head)
    const total = pts.length
    const idxTotal = tube ? tube.geometry.index.count : 0
    L.reveals.push(f => {
      const k = Math.max(2, Math.round(f * total))
      ln.geometry.setDrawRange(0, k)
      shadow.geometry.setDrawRange(0, k)
      if (tube) tube.geometry.setDrawRange(0, Math.round((idxTotal * k) / total / 3) * 3)
      head.visible = f < 1
      head.position.copy(pts[Math.min(total - 1, k - 1)])
    })
  }
}
