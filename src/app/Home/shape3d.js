import * as THREE from 'three'

const LINES = 72
const STEPS = 220

const VERT = `
uniform float uTime;
uniform float uReveal;
uniform float uPx;
uniform vec3 uW;
uniform vec3 uC1;
uniform vec3 uC2;
uniform vec3 uC3;
varying vec3 vColor;
varying float vA;
const float TAU = 6.2831853;

void main() {
  float u = position.x;
  float v = position.y;

  vec3 a = vec3((u - 0.5) * 7.0, 0.0, (v - 0.5) * 7.0);
  float r = length(a.xz);
  float k = r * 3.6 + 0.0001;
  float ring = sin(r * 3.6 - uTime * 2.2);
  a.y = 2.5 * sin(k) / k * (0.93 + 0.07 * sin(uTime * 1.4)) + 0.17 * ring * smoothstep(0.6, 1.8, r) - 0.7;
  float fa = smoothstep(3.55, 1.7, r);
  float ha = clamp(1.0 - r / 2.6, 0.0, 1.0);

  float th = u * TAU * 2.6 - uTime * 1.1 + v * 3.4;
  float env = exp(-pow((u - 0.5) * 2.7, 2.0));
  float rad = (0.1 + 1.95 * env) * (0.3 + 0.7 * v);
  vec3 b = vec3((u - 0.5) * 7.6, rad * cos(th), rad * sin(th));
  float fb = smoothstep(0.0, 0.14, u) * smoothstep(1.0, 0.86, u);
  float hb = env * smoothstep(0.15, 1.0, v);

  float p = u * TAU;
  float q = v * TAU;
  float tube = 0.78 + 0.26 * sin(5.0 * p + 2.0 * q - uTime * 1.5);
  vec3 c = vec3((2.15 + tube * cos(q)) * cos(p), tube * sin(q), (2.15 + tube * cos(q)) * sin(p));
  float fc = 0.85;
  float hc = clamp((tube - 0.52) / 0.52, 0.0, 1.0);

  vec3 pos = a * uW.x + b * uW.y + c * uW.z;
  float h = ha * uW.x + hb * uW.y + hc * uW.z;
  float fade = fa * uW.x + fb * uW.y + fc * uW.z;

  vec3 cool = mix(uC3, uC2, smoothstep(0.0, 0.45, h));
  vColor = mix(cool, uC1, smoothstep(0.4, 0.8, h));
  float flow = fract(u - uTime * 0.12 + v * 3.0);
  float spark = smoothstep(0.1, 0.0, min(flow, 1.0 - flow));
  vA = fade * (0.55 + 0.45 * spark) * smoothstep(u - 0.12, u, uReveal);

  vec4 mv = modelViewMatrix * vec4(pos, 1.0);
  gl_PointSize = uPx * (1.0 + spark * 1.6) * (12.0 / -mv.z);
  gl_Position = projectionMatrix * mv;
}`

const LINE_FRAG = `
uniform float uAlpha;
varying vec3 vColor;
varying float vA;
void main() {
  gl_FragColor = vec4(vColor, vA * uAlpha);
}`

const DOT_FRAG = `
uniform float uAlpha;
varying vec3 vColor;
varying float vA;
void main() {
  float d = length(gl_PointCoord - 0.5);
  if (d > 0.5) discard;
  gl_FragColor = vec4(vColor, smoothstep(0.5, 0.15, d) * vA * uAlpha);
}`

const PALETTES = {
  dark: { c: ['#ffc15a', '#46b4ff', '#8b6cff'], line: 0.55, dot: 0.6, blending: THREE.AdditiveBlending },
  light: { c: ['#e06c00', '#1f5ae0', '#7c3aed'], line: 0.75, dot: 0.8, blending: THREE.NormalBlending }
}

const VIEWS = {
  sinc: { w: [1, 0, 0], pitch: 0.2, yaw: 0.6 },
  packet: { w: [0, 1, 0], pitch: -0.1, yaw: -0.42 },
  torus: { w: [0, 0, 1], pitch: 0.34, yaw: 0 }
}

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

  const points = []
  const index = []
  for (let j = 0; j < LINES; j++) {
    for (let i = 0; i < STEPS; i++) {
      points.push(i / (STEPS - 1), j / LINES, 0)
      if (i) index.push(j * STEPS + i - 1, j * STEPS + i)
    }
  }
  const lineGeo = new THREE.BufferGeometry()
  lineGeo.setAttribute('position', new THREE.Float32BufferAttribute(points, 3))
  lineGeo.setIndex(index)
  const dotGeo = new THREE.BufferGeometry()
  dotGeo.setAttribute('position', new THREE.Float32BufferAttribute(points.filter((_, n) => Math.floor(n / 3) % 3 === 0), 3))

  const shared = {
    uTime: { value: 0 },
    uReveal: { value: reduced ? 1.2 : 0 },
    uPx: { value: 1.9 * renderer.getPixelRatio() },
    uW: { value: new THREE.Vector3(1, 0, 0) },
    uC1: { value: new THREE.Color() },
    uC2: { value: new THREE.Color() },
    uC3: { value: new THREE.Color() }
  }
  const make = fragmentShader =>
    new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader, uniforms: { ...shared, uAlpha: { value: 1 } }, transparent: true, depthWrite: false })
  const lineMat = make(LINE_FRAG)
  const dotMat = make(DOT_FRAG)
  for (const o of [new THREE.LineSegments(lineGeo, lineMat), new THREE.Points(dotGeo, dotMat)]) {
    o.frustumCulled = false
    root.add(o)
  }

  const paint = () => {
    const p = PALETTES[document.documentElement.dataset.theme === 'light' ? 'light' : 'dark']
    ;[shared.uC1, shared.uC2, shared.uC3].forEach((u, i) => u.value.set(p.c[i]))
    lineMat.uniforms.uAlpha.value = p.line
    dotMat.uniforms.uAlpha.value = p.dot
    for (const m of [lineMat, dotMat]) {
      m.blending = p.blending
      m.needsUpdate = true
    }
  }

  let view = VIEWS.sinc
  const target = new THREE.Vector3(...view.w)
  const offset = { x: 0, y: 0 }
  const pointer = { x: 0, y: 0 }
  let drag = null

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

  const down = e => {
    drag = { x: e.clientX, y: e.clientY, ox: offset.x, oy: offset.y }
    canvas.setPointerCapture(e.pointerId)
  }
  const move = e => {
    const r = canvas.getBoundingClientRect()
    pointer.x = (e.clientX - r.left) / r.width - 0.5
    pointer.y = (e.clientY - r.top) / r.height - 0.5
    if (!drag) return
    offset.x = drag.ox + (e.clientX - drag.x) * 0.008
    offset.y = THREE.MathUtils.clamp(drag.oy + (e.clientY - drag.y) * 0.004, -0.5, 0.7)
    if (reduced) render()
  }
  const up = () => (drag = null)
  canvas.style.touchAction = 'pan-y'
  canvas.addEventListener('pointerdown', down)
  canvas.addEventListener('pointermove', move)
  canvas.addEventListener('pointerup', up)
  canvas.addEventListener('pointercancel', up)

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
      canvas.removeEventListener('pointerdown', down)
      canvas.removeEventListener('pointermove', move)
      canvas.removeEventListener('pointerup', up)
      canvas.removeEventListener('pointercancel', up)
      lineGeo.dispose()
      dotGeo.dispose()
      lineMat.dispose()
      dotMat.dispose()
      renderer.dispose()
    }
  }
}
