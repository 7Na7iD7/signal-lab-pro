import * as THREE from 'three'

export function cssColor(el, name) {
  const v = getComputedStyle(el).getPropertyValue(`--${name}`).trim() || '#ffffff'
  return new THREE.Color(v)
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
