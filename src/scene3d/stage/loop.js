import * as THREE from 'three'
import { setWire } from './materials.js'

// Animation loop: camera flights, tickers, drawing and automatic quality drop on slow devices.
export function startLoop({ renderer, scene, camera, controls, floor, state, tickers, draw, resize }) {
  let frame = 0
  let slow = 0
  const clock = new THREE.Clock()
  const loop = () => {
    if (state.disposed) return
    frame = requestAnimationFrame(loop)
    if (!state.visible && !state.dirty) return
    state.dirty = false
    const dt = clock.getDelta()
    const fly = state.fly
    if (fly) {
      fly.t = Math.min(1, fly.t + dt * 2.2)
      const e = 1 - Math.pow(1 - fly.t, 3)
      camera.position.lerpVectors(fly.from, fly.to, e)
      if (fly.t >= 1) state.fly = null
      else state.dirty = true
    }
    controls.update()
    tickers.forEach(f => f(dt, clock.elapsedTime))
    if (state.wire) setWire(scene, true)
    if (state.shadows)
      scene.traverse(o => {
        if (o.isMesh && o !== floor) o.castShadow = true
      })
    draw()

    slow = dt > 0.045 ? slow + 1 : Math.max(0, slow - 1)
    if (slow > 12 && renderer.getPixelRatio() > 1) {
      renderer.setPixelRatio(1)
      resize()
      slow = 0
    }
  }
  loop()
  return () => cancelAnimationFrame(frame)
}
