import * as THREE from 'three'
import { SIZE } from './size.js'

// Discrete time: one bar per (k, n); returns the cursor update function.
export function addBars(g, { t, y, z, n, tau, X, Z, hs, hy, colors, parts }) {
  const { cHi, cRose, cAmber, cGrid } = colors
  const { slice, cutLine, ball, stem } = parts
  const box = new THREE.BoxGeometry(1, 1, 1)
  const mat = new THREE.MeshStandardMaterial({ roughness: 0.45, metalness: 0.15 })
  const total = n * t.length
  const inst = new THREE.InstancedMesh(box, mat, total)
  const cell = SIZE / n
  const m4 = new THREE.Matrix4()
  const color = new THREE.Color()
  const base = new Float32Array(total)
  let idx = 0
  for (let j = 0; j < t.length; j++) {
    for (let i = 0; i < n; i++) {
      const v = z[j][i] * hs
      base[idx] = v
      const h = Math.max(Math.abs(v), 0.0001)
      m4.compose(
        new THREE.Vector3(X(tau[i]), v / 2, Z(t[j])),
        new THREE.Quaternion(),
        new THREE.Vector3(cell * 0.78, h, (SIZE / t.length) * 0.78)
      )
      inst.setMatrixAt(idx, m4)
      inst.setColorAt(idx, color.copy(Math.abs(z[j][i]) < 1e-12 ? cGrid : z[j][i] > 0 ? cHi : cRose))
      idx++
    }
  }
  g.add(inst)
  let lastRow = -1
  return c => {
    const j = Math.max(0, Math.min(t.length - 1, Math.round(c.index)))
    const zz = Z(t[j])
    slice.position.z = zz
    cutLine.position.z = zz
    ball.position.set(SIZE / 2 + 1.1, y[j] * hy, zz)
    stem.geometry.setFromPoints([new THREE.Vector3(SIZE / 2 + 1.1, 0, zz), ball.position])
    if (j !== lastRow) {
      let k = 0
      for (let jj = 0; jj < t.length; jj++) {
        for (let i = 0; i < n; i++) {
          const val = z[jj][i]
          const c0 = Math.abs(val) < 1e-12 ? cGrid : val > 0 ? cHi : cRose
          inst.setColorAt(k++, jj === j && Math.abs(val) >= 1e-12 ? color.copy(cAmber) : c0)
        }
      }
      inst.instanceColor.needsUpdate = true
      lastRow = j
    }
  }
}
