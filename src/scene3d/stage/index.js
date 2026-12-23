import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { createGizmo } from './gizmo.js'
import { createEnvironment } from './environment.js'
import { createEffects } from './effects.js'
import { createSceneCommands } from './controlsApi.js'
import { disposeTree } from './materials.js'
import { startLoop } from './loop.js'

export { cssColor, line, arrowAxis, textSprite } from './helpers.js'

function createRenderer(container) {
  let renderer
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' })
  } catch {
    return null
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
  renderer.setClearColor(0x000000, 0)
  renderer.toneMapping = THREE.NeutralToneMapping
  renderer.toneMappingExposure = 1.0
  container.appendChild(renderer.domElement)
  return renderer
}

function createControls(camera, renderer, opts) {
  const controls = new OrbitControls(camera, renderer.domElement)
  controls.enableDamping = true
  controls.dampingFactor = 0.08
  controls.autoRotate = opts.autoRotate ?? true
  controls.autoRotateSpeed = 0.7
  controls.target.set(...(opts.target || [0, 0, 0]))
  controls.maxDistance = 60
  controls.minDistance = 4
  controls.addEventListener('start', () => {
    controls.autoRotate = false
  })
  return controls
}

export function createStage(container, opts = {}) {
  const renderer = createRenderer(container)
  if (!renderer) return null
  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 200)
  camera.position.set(...(opts.camera || [10, 6, 12]))
  const controls = createControls(camera, renderer, opts)
  const env = createEnvironment(renderer, scene, container)
  const state = { dirty: true, visible: true, disposed: false, wire: false, shadows: false, tour: false, fly: null }
  const invalidate = () => {
    state.dirty = true
  }
  const effects = createEffects({ renderer, scene, camera, container, state, invalidate })
  const drawGizmo = createGizmo()

  const tickers = new Set()
  tickers.add((dt, t) => {
    if (env.dust.visible) env.dust.rotation.y += dt * 0.03
    if (state.tour) {
      const d = camera.position.distanceTo(controls.target)
      camera.position.y += (controls.target.y + d * (0.45 + 0.3 * Math.sin(t * 0.5)) - camera.position.y) * 0.03
    }
  })

  const resize = () => {
    const w = container.clientWidth
    const h = container.clientHeight
    if (!w || !h) return
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    effects.resize(w, h)
  }
  const ro = new ResizeObserver(resize)
  ro.observe(container)
  resize()

  const io = new IntersectionObserver(es => {
    state.visible = es[0].isIntersecting
  })
  io.observe(container)

  const draw = () => {
    effects.render()
    drawGizmo(renderer, container, camera, controls.target)
  }
  const stopLoop = startLoop({ renderer, scene, camera, controls, floor: env.floor, state, tickers, draw, resize })

  const onLost = e => e.preventDefault()
  renderer.domElement.addEventListener('webglcontextlost', onLost)

  const api = {
    THREE,
    scene,
    camera,
    controls,
    renderer,
    tickers,
    invalidate,
    ...createSceneCommands({ scene, camera, controls, renderer, env, state, opts }),
    setBloom: effects.setBloom,
    setAnaglyph: effects.setAnaglyph,
    snapshot() {
      draw()
      return renderer.domElement.toDataURL('image/png')
    },
    dispose() {
      state.disposed = true
      stopLoop()
      ro.disconnect()
      io.disconnect()
      renderer.domElement.removeEventListener('webglcontextlost', onLost)
      controls.dispose()
      disposeTree(scene)
      renderer.dispose()
      renderer.domElement.remove()
    }
  }
  setTimeout(() => api.setBloom(true), 0)
  return api
}
