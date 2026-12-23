import * as THREE from 'three'
import { SIZE } from './size.js'

// Continuous time: the x(τ)·h(t−τ) surface; returns the cursor update function.
export function addSurface(g, { t, y, z, n, tau, X, Z, hs, hy, zmax, colors: theme, parts }) {
  const { cHi, cRose, cGrid } = theme
  const { slice, cutLine, ball, stem } = parts
  const geo = new THREE.PlaneGeometry(SIZE, SIZE, n - 1, t.length - 1)
  geo.rotateX(-Math.PI / 2)
  const pos = geo.attributes.position
  const colors = new Float32Array(pos.count * 3)
  const col = new THREE.Color()
  for (let j = 0; j < t.length; j++) {
    for (let i = 0; i < n; i++) {
      const k = j * n + i
      const val = z[j][i]
      pos.setXYZ(k, X(tau[i]), val * hs, Z(t[j]))
      const a = Math.min(1, Math.abs(val) / zmax)
      col.copy(val >= 0 ? cHi : cRose).lerp(new THREE.Color(0x0a0f18), 0.55 - 0.5 * a)
      colors.set([col.r, col.g, col.b], k * 3)
    }
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3))
  geo.computeVertexNormals()
  const mesh = new THREE.Mesh(
    geo,
    new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.55, metalness: 0.1 })
  )
  g.add(mesh)
  const wire = new THREE.LineSegments(
    new THREE.WireframeGeometry(geo),
    new THREE.LineBasicMaterial({ color: cGrid, transparent: true, opacity: 0.25 })
  )
  g.add(wire)
  return c => {
    const j = Math.max(0, Math.min(t.length - 1, Math.round(c.index)))
    const zz = Z(t[j])
    slice.position.z = zz
    const pts = []
    for (let i = 0; i < n; i++) pts.push(new THREE.Vector3(X(tau[i]), z[j][i] * hs + 0.03, zz))
    cutLine.geometry.setFromPoints(pts)
    cutLine.position.z = 0
    ball.position.set(SIZE / 2 + 1.1, y[j] * hy, zz)
    stem.geometry.setFromPoints([new THREE.Vector3(SIZE / 2 + 1.1, 0, zz), ball.position])
  }
}
