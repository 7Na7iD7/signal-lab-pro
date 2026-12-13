import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'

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
  // نورپردازی استودیویی (PBR): بازتاب محیط روی سطح‌ها
  const pmrem = new THREE.PMREMGenerator(renderer)
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
  scene.environmentIntensity = 0.55
  pmrem.dispose()
  renderer.toneMapping = THREE.NeutralToneMapping // نگاشت رنگ سینمایی
  renderer.toneMappingExposure = 1.0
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
  scene.add(new THREE.HemisphereLight(0xffffff, 0x445566, 0.95))
  // کف شبکه‌ای (پیش‌فرض خاموش) و ژیزموی جهت‌یاب گوشه‌ی تصویر
  const grid = new THREE.GridHelper(20, 20, cssColor(container, 'axis'), cssColor(container, 'grid'))
  grid.material.transparent = true
  grid.material.opacity = 0.5
  grid.visible = false
  scene.add(grid)
  const gScene = new THREE.Scene()
  const gCam = new THREE.OrthographicCamera(-1.7, 1.7, 1.7, -1.7, 0.1, 20)
  for (const [n, d, c] of [['X', [1, 0, 0], 0xff6b81], ['Y', [0, 1, 0], 0x7bed9f], ['Z', [0, 0, 1], 0x70a1ff]]) {
    const col = new THREE.Color(c), v = new THREE.Vector3(...d)
    gScene.add(arrowAxis(THREE, new THREE.Vector3(), v.clone().multiplyScalar(1.1), col))
    const sp = textSprite(THREE, n, col, 0.45)
    sp.position.copy(v.clone().multiplyScalar(1.6))
    gScene.add(sp)
  }
  let wire = false
  let composer = null
  let ana = null
  let anaOn = false
  let tourOn = false
  const bg = () => {
    const on = bloomOn || anaOn, c = cssColor(container, 's0')
    scene.background = on ? c : null
    scene.fog = on ? new THREE.FogExp2(c, 0.006) : null // محو شدن با عمق
  }
  // غبار ذره‌ای محیط برای حس عمق
  const dust = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(Float32Array.from({ length: 1500 }, () => (Math.random() - 0.5) * 36), 3)), new THREE.PointsMaterial({ color: cssColor(container, 'hi'), size: 0.07, transparent: true, opacity: 0.5, depthWrite: false }))
  dust.visible = false
  scene.add(dust)
  const sceneTick = (dt, t) => {
    if (dust.visible) dust.rotation.y += dt * 0.03
    if (tourOn) { const d = camera.position.distanceTo(controls.target); camera.position.y += (controls.target.y + d * (0.45 + 0.3 * Math.sin(t * 0.5)) - camera.position.y) * 0.03 }
  }
  let bloomOn = false
  let shadows = false
  let slow = 0
  const key = new THREE.DirectionalLight(0xffffff, 1.1)
  key.position.set(6, 10, 8)
  scene.add(key)
  const fill = new THREE.DirectionalLight(0xffffff, 0.35)
  fill.position.set(-8, 4, -6)
  scene.add(fill)
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({ opacity: 0.3 }))
  floor.rotation.x = -Math.PI / 2
  floor.receiveShadow = true
  floor.visible = false
  scene.add(floor)
  key.shadow.mapSize.set(1024, 1024)
  Object.assign(key.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 0.5, far: 60 })
  key.shadow.bias = -0.0005

  const tickers = new Set()
  tickers.add(sceneTick)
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
    if (composer) composer.setSize(w, h)
    if (ana) ana.setSize(w, h)
  }
  const ro = new ResizeObserver(resize)
  ro.observe(container)
  resize()

  const io = new IntersectionObserver(es => {
    visible = es[0].isIntersecting
  })
  io.observe(container)

  const applyWire = () => scene.traverse(o => { if (o.isMesh && o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => (m.wireframe = wire)) })
  const draw = () => {
    if (anaOn && ana) ana.render(scene, camera)
    else if (bloomOn && composer) composer.render()
    else renderer.render(scene, camera)
    const w = container.clientWidth, h = container.clientHeight, s = Math.min(96, Math.round(w * 0.22))
    if (s < 48) return
    gCam.position.copy(camera.position).sub(controls.target).setLength(5)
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
    if (wire) applyWire()
    if (shadows) scene.traverse(o => { if (o.isMesh && o !== floor) o.castShadow = true })
    draw()
    // کیفیت تطبیقی: اگر کند بود، وضوح پیکسلی را کم کن
    slow = dt > 0.045 ? slow + 1 : Math.max(0, slow - 1)
    if (slow > 12 && renderer.getPixelRatio() > 1) { renderer.setPixelRatio(1); resize(); slow = 0 }
  }
  loop()

  const onLost = e => e.preventDefault()
  renderer.domElement.addEventListener('webglcontextlost', onLost)

  const api = {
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
      draw()
      return renderer.domElement.toDataURL('image/png')
    },
    setShadows(on) {
      shadows = on
      renderer.shadowMap.enabled = on
      renderer.shadowMap.type = THREE.PCFSoftShadowMap
      key.castShadow = on
      floor.visible = on
      scene.traverse(o => { if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => (m.needsUpdate = true)) })
      dirty = true
    },
    // درخشش (Bloom): روی زمینه‌ی کدر رندر می‌شود تا هاله روی صفحه‌ی شفاف لکه نیندازد
    async setBloom(on) {
      if (on && !composer) {
        const [a, b, c, d] = await Promise.all([
          import('three/examples/jsm/postprocessing/EffectComposer.js'), import('three/examples/jsm/postprocessing/RenderPass.js'),
          import('three/examples/jsm/postprocessing/UnrealBloomPass.js'), import('three/examples/jsm/postprocessing/OutputPass.js')
        ])
        if (disposed) return
        const w = container.clientWidth, h = container.clientHeight
        composer = new a.EffectComposer(renderer, new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: 4 }))
        composer.addPass(new b.RenderPass(scene, camera))
        composer.addPass(new c.UnrealBloomPass(new THREE.Vector2(w, h), 0.3, 0.55, 0.88))
        composer.addPass(new d.OutputPass())
      }
      bloomOn = on
      bg()
      dirty = true
    },
    setDust(on) { dust.visible = on; dirty = true },
    setTour(on) { tourOn = on; controls.autoRotate = on; controls.autoRotateSpeed = on ? 2.4 : 0.8; if (on) dust.visible = true; dirty = true },
    setFov(v) { camera.fov = v; camera.updateProjectionMatrix(); dirty = true },
    setClip(v) { renderer.clippingPlanes = v == null ? [] : [new THREE.Plane(new THREE.Vector3(-1, 0, 0), v)]; dirty = true },
    // سه‌بعدی واقعی با عینک سرخ‌آبی
    async setAnaglyph(on) {
      if (on && !ana) {
        const { AnaglyphEffect } = await import('three/examples/jsm/effects/AnaglyphEffect.js')
        if (disposed) return
        ana = new AnaglyphEffect(renderer); ana.setSize(container.clientWidth, container.clientHeight)
      }
      anaOn = on; bg(); dirty = true
    },
    toggleGrid(v) { grid.visible = v ?? !grid.visible; dirty = true; return grid.visible },
    setWireframe(on) { wire = on; if (!on) scene.traverse(o => { if (o.isMesh && o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => (m.wireframe = false)) }); dirty = true },
    reset() { camera.position.set(...(opts.camera || [10, 6, 12])); controls.target.set(...(opts.target || [0, 0, 0])); controls.autoRotate = false; dirty = true },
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
  setTimeout(() => api.setBloom(true), 0) // درخشش پیش‌فرض روشن
  return api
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
