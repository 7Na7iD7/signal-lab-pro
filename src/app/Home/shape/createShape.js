import * as THREE from 'three'
import { VIEWS } from './config.js'
import { createMesh } from './mesh.js'
import { trackPointer } from './pointer.js'

export function createShape(canvas, { reduced }) {
  let renderer
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true })
  } catch {
    return null
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
  renderer.setClearColor(0x000000, 0)
  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 60)
  const root = new THREE.Group()
  scene.add(root)
  const { shared, paint, dispose: disposeMesh } = createMesh(root, renderer.getPixelRatio(), reduced)

  let view = VIEWS.sinc
  const target = new THREE.Vector3(...view.w)
  const { offset, pointer, dispose: disposePointer } = trackPointer(canvas, () => reduced && render())

  const step = dt => {
    const k = reduced ? 1 : 1 - Math.pow(0.04, dt)
    shared.uTime.value += dt
    shared.uReveal.value = reduced ? 1.2 : Math.min(1.2, shared.uReveal.value + dt * 0.7)
    shared.uW.value.lerp(target, k)
    const sway = reduced ? 0 : Math.sin(shared.uTime.value * 0.25) * 0.22
    root.rotation.y += (view.yaw + offset.x + sway + pointer.x * 0.2 - root.rotation.y) * (reduced ? 1 : 0.06)
    root.rotation.x += (view.pitch + offset.y + pointer.y * 0.12 - root.rotation.x) * (reduced ? 1 : 0.06)
  }
  const render = () => {
    if (reduced) step(0)
    renderer.render(scene, camera)
  }

  const ro = new ResizeObserver(() => {
    const w = canvas.clientWidth
    const h = canvas.clientHeight
    if (!w || !h) return
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    const d = 12.6 * Math.max(1, 1.08 / camera.aspect)
    camera.position.set(0, d * 0.34, d * 0.94)
    camera.lookAt(0, 0, 0)
    camera.updateProjectionMatrix()
    render()
  })
  ro.observe(canvas)
  const theme = new MutationObserver(() => {
    paint()
    render()
  })
  theme.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
  paint()

  let raf = 0
  let visible = true
  let last = 0
  const loop = now => {
    raf = requestAnimationFrame(loop)
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0
    last = now
    if (!visible) return
    step(dt)
    renderer.render(scene, camera)
  }
  const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting))
  io.observe(canvas)
  if (!reduced) raf = requestAnimationFrame(loop)

  return {
    setShape(id) {
      view = VIEWS[id]
      target.set(...view.w)
      offset.x = offset.y = 0
      render()
    },
    dispose() {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      theme.disconnect()
      disposePointer()
      disposeMesh()
      renderer.dispose()
    }
  }
}
