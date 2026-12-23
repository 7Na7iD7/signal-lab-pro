import * as THREE from 'three'
import { arrowAxis, textSprite } from './helpers.js'

// Small XYZ compass drawn in the bottom-right corner of every scene.
export function createGizmo() {
  const gScene = new THREE.Scene()
  const gCam = new THREE.OrthographicCamera(-1.7, 1.7, 1.7, -1.7, 0.1, 20)
  for (const [n, d, c] of [
    ['X', [1, 0, 0], 0xff6b81],
    ['Y', [0, 1, 0], 0x7bed9f],
    ['Z', [0, 0, 1], 0x70a1ff]
  ]) {
    const col = new THREE.Color(c),
      v = new THREE.Vector3(...d)
    gScene.add(arrowAxis(THREE, new THREE.Vector3(), v.clone().multiplyScalar(1.1), col))
    const sp = textSprite(THREE, n, col, 0.45)
    sp.position.copy(v.clone().multiplyScalar(1.6))
    gScene.add(sp)
  }
  return (renderer, container, camera, target) => {
    const w = container.clientWidth,
      h = container.clientHeight,
      s = Math.min(96, Math.round(w * 0.22))
    if (s < 48) return
    gCam.position.copy(camera.position).sub(target).setLength(5)
    gCam.quaternion.copy(camera.quaternion)
    renderer.autoClear = false
    renderer.setScissorTest(true)
    renderer.setViewport(w - s - 8, 8, s, s)
    renderer.setScissor(w - s - 8, 8, s, s)
    renderer.clearDepth()
    renderer.render(gScene, gCam)
    renderer.setScissorTest(false)
    renderer.setViewport(0, 0, w, h)
    renderer.autoClear = true
  }
}
