import * as THREE from 'three'
import { LINES, STEPS, PALETTES } from './config.js'
import { VERT, LINE_FRAG, DOT_FRAG } from './shaders.js'

// A bundle of lines plus sparse dots; the vertex shader bends them into the chosen shape.
export function createMesh(root, pixelRatio, reduced) {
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
  dotGeo.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(
      points.filter((_, n) => Math.floor(n / 3) % 3 === 0),
      3
    )
  )

  const shared = {
    uTime: { value: 0 },
    uReveal: { value: reduced ? 1.2 : 0 },
    uPx: { value: 1.9 * pixelRatio },
    uW: { value: new THREE.Vector3(1, 0, 0) },
    uC1: { value: new THREE.Color() },
    uC2: { value: new THREE.Color() },
    uC3: { value: new THREE.Color() }
  }
  const make = fragmentShader =>
    new THREE.ShaderMaterial({
      vertexShader: VERT,
      fragmentShader,
      uniforms: { ...shared, uAlpha: { value: 1 } },
      transparent: true,
      depthWrite: false
    })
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
  const dispose = () => [lineGeo, dotGeo, lineMat, dotMat].forEach(o => o.dispose())
  return { shared, paint, dispose }
}
