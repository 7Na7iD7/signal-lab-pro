import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { cssColor } from './helpers.js'

// Lighting, image-based environment, ground grid, dust particles and shadow floor.
export function createEnvironment(renderer, scene, container) {
  const pmrem = new THREE.PMREMGenerator(renderer)
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
  scene.environmentIntensity = 0.55
  pmrem.dispose()
  scene.add(new THREE.HemisphereLight(0xffffff, 0x445566, 0.95))
  const grid = new THREE.GridHelper(20, 20, cssColor(container, 'axis'), cssColor(container, 'grid'))
  grid.material.transparent = true
  grid.material.opacity = 0.5
  grid.visible = false
  scene.add(grid)
  const dust = new THREE.Points(
    new THREE.BufferGeometry().setAttribute(
      'position',
      new THREE.BufferAttribute(
        Float32Array.from({ length: 1500 }, () => (Math.random() - 0.5) * 36),
        3
      )
    ),
    new THREE.PointsMaterial({
      color: cssColor(container, 'hi'),
      size: 0.07,
      transparent: true,
      opacity: 0.5,
      depthWrite: false
    })
  )
  dust.visible = false
  scene.add(dust)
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
  return { grid, dust, key, floor }
}
