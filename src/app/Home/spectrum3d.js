import * as THREE from 'three'
import { harmonics, partial, term } from './series.js'

const WIDTH = 6.4
const PERIODS = 2
const COUNT = 7
const GAP = 0.62

const TUBE_VERT = `
varying float vT;
void main() {
  vT = uv.x;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`

const TUBE_FRAG = `
uniform vec3 uColor;
uniform float uTime;
uniform float uReveal;
uniform float uBase;
uniform float uSeed;
varying float vT;
void main() {
  float reveal = 1.0 - smoothstep(uReveal - 0.04, uReveal, vT);
  float d = abs(vT - fract(uTime * 0.18 + uSeed));
  float glow = smoothstep(0.14, 0.0, min(d, 1.0 - d));
  float edge = smoothstep(0.0, 0.06, vT) * smoothstep(1.0, 0.94, vT);
  gl_FragColor = vec4(uColor * (0.85 + glow), (uBase + glow * 0.8) * reveal * edge);
}`

const DOT_VERT = `
uniform float uTime;
uniform float uPx;
varying float vA;
void main() {
  vec3 p = position;
  float r = length(p.xz - vec2(0.0, -1.8));
  p.y += 0.14 * sin(r * 2.6 - uTime * 1.6) / (1.0 + r * 0.35);
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  vA = smoothstep(7.5, 1.0, r);
  gl_PointSize = uPx * (9.0 / -mv.z);
  gl_Position = projectionMatrix * mv;
}`

const DOT_FRAG = `
uniform vec3 uColor;
varying float vA;
void main() {
  float d = length(gl_PointCoord - 0.5);
  if (d > 0.5) discard;
  gl_FragColor = vec4(uColor, smoothstep(0.5, 0.15, d) * vA * 0.55);
}`

export function createSpectrum(canvas, { reduced }) {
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
  const waves = new THREE.Group()
  scene.add(root)
  root.add(waves)

  const floor = []
  for (let x = -7; x <= 7; x += 0.26) for (let z = -8; z <= 3; z += 0.26) floor.push(x, -1.55, z)
  const floorGeo = new THREE.BufferGeometry()
  floorGeo.setAttribute('position', new THREE.Float32BufferAttribute(floor, 3))
  const floorMat = new THREE.ShaderMaterial({
    vertexShader: DOT_VERT,
    fragmentShader: DOT_FRAG,
    uniforms: { uTime: { value: 0 }, uPx: { value: 2.4 * renderer.getPixelRatio() }, uColor: { value: new THREE.Color('#6f94bd') } },
    transparent: true,
    depthWrite: false
  })
  root.add(new THREE.Points(floorGeo, floorMat))

  let materials = []
  let elapsed = 0
  let born = 0

  const clear = () => {
    waves.traverse(o => {
      o.geometry?.dispose()
      o.material?.dispose()
    })
    waves.clear()
    materials = []
  }

  const tube = (fn, z, color, radius, base, delay, seed) => {
    const pts = Array.from({ length: 241 }, (_, i) => {
      const u = i / 240
      return new THREE.Vector3((u - 0.5) * WIDTH, fn(u * PERIODS), z)
    })
    const material = new THREE.ShaderMaterial({
      vertexShader: TUBE_VERT,
      fragmentShader: TUBE_FRAG,
      uniforms: { uColor: { value: new THREE.Color(color) }, uTime: { value: 0 }, uReveal: { value: reduced ? 1.1 : 0 }, uBase: { value: base }, uSeed: { value: seed } },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    })
    material.userData.delay = delay
    materials.push(material)
    waves.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 260, radius, 6, false), material))
  }

  const setSeries = series => {
    clear()
    born = elapsed
    const hs = harmonics(series, COUNT)
    const from = new THREE.Color('#5cb8ff')
    const to = new THREE.Color('#a68bff')
    tube(t => partial(hs, t), 0.7, '#ffc15a', 0.028, 0.9, 0, 0)
    tube(t => partial(hs, t), 0.7, '#ffc15a', 0.085, 0.1, 0, 0)
    hs.forEach((h, i) => {
      const z = -i * GAP - 0.25
      const color = from.clone().lerp(to, i / (COUNT - 1))
      tube(t => term(h, t), z, color, 0.011, 0.55, 0.25 + i * 0.12, (i * 0.29) % 1)
      const height = Math.abs(h.a)
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.09, height, 0.09), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.85 }))
      bar.position.set(WIDTH / 2 + 0.42, -1.55 + height / 2, z)
      waves.add(bar)
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.06, 14, 14), new THREE.MeshBasicMaterial({ color: '#ffdf9e' }))
      cap.position.set(bar.position.x, -1.55 + height, z)
      waves.add(cap)
    })
    render()
  }

  let yaw = -0.62
  let drag = null
  const pointer = { x: 0, y: 0 }

  const step = dt => {
    elapsed += dt
    floorMat.uniforms.uTime.value = elapsed
    for (const m of materials) {
      m.uniforms.uTime.value = elapsed
      m.uniforms.uReveal.value = reduced ? 1.1 : Math.min(1.1, Math.max(0, (elapsed - born - m.userData.delay) / 1.4) * 1.1)
    }
    const sway = reduced ? 0 : Math.sin(elapsed * 0.22) * 0.13
    root.rotation.y += (yaw + sway + pointer.x * 0.1 - root.rotation.y) * (reduced ? 1 : 0.07)
    root.rotation.x += (pointer.y * 0.05 - root.rotation.x) * 0.07
  }

  function render() {
    if (reduced) step(0)
    renderer.render(scene, camera)
  }

  const down = e => {
    drag = { x: e.clientX, yaw }
    canvas.setPointerCapture(e.pointerId)
  }
  const move = e => {
    const r = canvas.getBoundingClientRect()
    pointer.x = (e.clientX - r.left) / r.width - 0.5
    pointer.y = (e.clientY - r.top) / r.height - 0.5
    if (drag) {
      yaw = THREE.MathUtils.clamp(drag.yaw + (e.clientX - drag.x) * 0.006, -1.45, 0.45)
      if (reduced) render()
    }
  }
  const up = () => (drag = null)
  canvas.style.touchAction = 'pan-y'
  canvas.addEventListener('pointerdown', down)
  canvas.addEventListener('pointermove', move)
  canvas.addEventListener('pointerup', up)
  canvas.addEventListener('pointercancel', up)

  const resize = () => {
    const w = canvas.clientWidth
    const h = canvas.clientHeight
    if (!w || !h) return
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    const distance = 11.2 * Math.max(1, 1.5 / camera.aspect)
    camera.position.set(0, distance * 0.27, distance)
    camera.lookAt(0, -0.35, -1.2)
    camera.updateProjectionMatrix()
    render()
  }
  const ro = new ResizeObserver(resize)
  ro.observe(canvas)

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
  resize()

  return {
    setSeries,
    dispose() {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      canvas.removeEventListener('pointerdown', down)
      canvas.removeEventListener('pointermove', move)
      canvas.removeEventListener('pointerup', up)
      canvas.removeEventListener('pointercancel', up)
      clear()
      floorGeo.dispose()
      floorMat.dispose()
      renderer.dispose()
    }
  }
}
