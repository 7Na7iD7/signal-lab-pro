import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'

export function cssColor(el, name) {
  const v = getComputedStyle(el).getPropertyValue(`--${name}`).trim() || '#ffffff'
  return new THREE.Color(v)
}

export function createStage(container, opts = {}) {
  let renderer
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' })
  } catch {
    return null
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
  renderer.setClearColor(0x000000, 0)
  container.appendChild(renderer.domElement)
  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 200)
  camera.position.set(...(opts.camera || [10, 6, 12]))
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
  scene.add(new THREE.AmbientLight(0xffffff, 0.75))
  const key = new THREE.DirectionalLight(0xffffff, 1.1)
  key.position.set(6, 10, 8)
  scene.add(key)
  const fill = new THREE.DirectionalLight(0xffffff, 0.35)
  fill.position.set(-8, 4, -6)
  scene.add(fill)

  const tickers = new Set()
  let frame = 0
  let visible = true
  let dirty = true
  let disposed = false
  const clock = new THREE.Clock()
  let fly = null

  const resize = () => {
    const w = container.clientWidth
    const h = container.clientHeight
    if (!w || !h) return
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
  }
  const ro = new ResizeObserver(resize)
  ro.observe(container)
  resize()

  const io = new IntersectionObserver(es => {
    visible = es[0].isIntersecting
  })
  io.observe(container)

  const loop = () => {
    if (disposed) return
    frame = requestAnimationFrame(loop)
    if (!visible && !dirty) return
    dirty = false
    const dt = clock.getDelta()
    if (fly) {
      fly.t = Math.min(1, fly.t + dt * 2.2)
      const e = 1 - Math.pow(1 - fly.t, 3)
      camera.position.lerpVectors(fly.from, fly.to, e)
      if (fly.t >= 1) fly = null
      else dirty = true
    }
    controls.update()
    tickers.forEach(f => f(dt, clock.elapsedTime))
    renderer.render(scene, camera)
  }
  loop()

  const onLost = e => e.preventDefault()
  renderer.domElement.addEventListener('webglcontextlost', onLost)

  return {
    THREE,
    scene,
    camera,
    controls,
    renderer,
    tickers,
    invalidate: () => {
      dirty = true
    },
    setView(name) {
      const dirs = { iso: [0.62, 0.45, 0.64], top: [0, 1, 0.001], front: [0, 0.12, 1], side: [1, 0.12, 0], back: [0.4, 0.3, -1] }
      const d = camera.position.distanceTo(controls.target)
      const v = new THREE.Vector3(...(dirs[name] || dirs.iso)).normalize().multiplyScalar(d)
      controls.autoRotate = false
      fly = { from: camera.position.clone(), to: controls.target.clone().add(v), t: 0 }
      dirty = true
    },
    snapshot() {
      renderer.render(scene, camera)
      return renderer.domElement.toDataURL('image/png')
    },
    setAutoRotate: v => {
      controls.autoRotate = v
    },
    clear(group) {
      group.traverse(o => {
        if (o.geometry) o.geometry.dispose()
        if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => m.dispose())
      })
      scene.remove(group)
    },
    dispose() {
      disposed = true
      cancelAnimationFrame(frame)
      ro.disconnect()
      io.disconnect()
      renderer.domElement.removeEventListener('webglcontextlost', onLost)
      controls.dispose()
      scene.traverse(o => {
        if (o.geometry) o.geometry.dispose()
        if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => m.dispose())
      })
      renderer.dispose()
      renderer.domElement.remove()
    }
  }
}

export function line(THREE, pts, color, opacity = 1) {
  const g = new THREE.BufferGeometry().setFromPoints(pts)
  return new THREE.Line(g, new THREE.LineBasicMaterial({ color, transparent: opacity < 1, opacity }))
}

export function arrowAxis(THREE, from, to, color) {
  const g = new THREE.Group()
  g.add(line(THREE, [from, to], color, 0.9))
  const dir = to.clone().sub(from).normalize()
  const cone = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.34, 12), new THREE.MeshBasicMaterial({ color }))
  cone.position.copy(to)
  cone.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir)
  g.add(cone)
  return g
}

export function textSprite(THREE, text, color, scale = 1) {
  const c = document.createElement('canvas')
  c.width = 256
  c.height = 96
  const x = c.getContext('2d')
  x.font = '600 44px ui-monospace,Menlo,Consolas,monospace'
  x.textAlign = 'center'
  x.textBaseline = 'middle'
  x.fillStyle = '#' + color.getHexString()
  x.fillText(text, 128, 48)
  const tex = new THREE.CanvasTexture(c)
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false }))
  sp.scale.set(2.2 * scale, 0.82 * scale, 1)
  return sp
}
