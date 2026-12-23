import * as THREE from 'three'
import { line, arrowAxis, textSprite } from '../../stage/index.js'
import { SIZE, H } from './size.js'

// Floor, axes, the output curve y, the sliding slice plane and its markers.
export function addFrame(g, { t, y, n, tau, mode, X, Z, hy, colors }) {
  const { cHi, cAmber, cAxis, cGrid, cT3 } = colors
  const floor = new THREE.GridHelper(SIZE, 14, cAxis, cGrid)
  floor.position.y = 0
  g.add(floor)
  g.add(
    arrowAxis(
      THREE,
      new THREE.Vector3(-SIZE / 2 - 0.3, 0, SIZE / 2 + 0.4),
      new THREE.Vector3(SIZE / 2 + 0.9, 0, SIZE / 2 + 0.4),
      cAxis
    )
  )
  g.add(
    arrowAxis(
      THREE,
      new THREE.Vector3(SIZE / 2 + 0.4, 0, SIZE / 2 + 0.3),
      new THREE.Vector3(SIZE / 2 + 0.4, 0, -SIZE / 2 - 0.9),
      cAxis
    )
  )
  const lt = textSprite(THREE, mode === 'dt' ? 'k' : 'τ', cT3, 0.9)
  lt.position.set(SIZE / 2 + 1.6, 0.2, SIZE / 2 + 0.4)
  const ln = textSprite(THREE, mode === 'dt' ? 'n' : 't', cT3, 0.9)
  ln.position.set(SIZE / 2 + 0.4, 0.2, -SIZE / 2 - 1.7)
  g.add(lt, ln)

  const sliceGeo = new THREE.PlaneGeometry(SIZE, H * 2.2)
  const slice = new THREE.Mesh(
    sliceGeo,
    new THREE.MeshBasicMaterial({
      color: cAmber,
      transparent: true,
      opacity: 0.13,
      side: THREE.DoubleSide,
      depthWrite: false
    })
  )
  slice.position.y = H * 1.1 - H * 0.4
  g.add(slice)
  const cutLine = line(
    THREE,
    Array.from({ length: n }, (_, i) => new THREE.Vector3(X(tau[i]), 0.02, 0)),
    cAmber,
    1
  )
  cutLine.material.linewidth = 2
  g.add(cutLine)

  const yPts = t.map((tv, j) => new THREE.Vector3(SIZE / 2 + 1.1, y[j] * hy, Z(tv)))
  g.add(line(THREE, yPts, cHi, 1))
  g.add(
    line(
      THREE,
      t.map((tv, j) => new THREE.Vector3(SIZE / 2 + 1.1, 0, Z(tv))),
      cAxis,
      0.6
    )
  )
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.17, 20, 20), new THREE.MeshBasicMaterial({ color: cAmber }))
  g.add(ball)
  const stem = line(THREE, [new THREE.Vector3(), new THREE.Vector3()], cAmber, 0.8)
  g.add(stem)
  return { slice, cutLine, ball, stem }
}
