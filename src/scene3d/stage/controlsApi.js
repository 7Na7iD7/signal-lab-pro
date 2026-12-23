import * as THREE from 'three'
import { eachMaterial, setWire, disposeTree } from './materials.js'

// Commands the 3D toolbar can send to a scene.
export function createSceneCommands({ scene, camera, controls, renderer, env, state, opts }) {
  const { grid, dust, key, floor } = env
  return {
    setView(name) {
      const dirs = {
        iso: [0.62, 0.45, 0.64],
        top: [0, 1, 0.001],
        front: [0, 0.12, 1],
        side: [1, 0.12, 0],
        back: [0.4, 0.3, -1]
      }
      const d = camera.position.distanceTo(controls.target)
      const v = new THREE.Vector3(...(dirs[name] || dirs.iso)).normalize().multiplyScalar(d)
      controls.autoRotate = false
      state.fly = { from: camera.position.clone(), to: controls.target.clone().add(v), t: 0 }
      state.dirty = true
    },
    setShadows(on) {
      state.shadows = on
      renderer.shadowMap.enabled = on
      renderer.shadowMap.type = THREE.PCFSoftShadowMap
      key.castShadow = on
      floor.visible = on
      eachMaterial(scene, m => (m.needsUpdate = true))
      state.dirty = true
    },
    setDust(on) {
      dust.visible = on
      state.dirty = true
    },
    setTour(on) {
      state.tour = on
      controls.autoRotate = on
      controls.autoRotateSpeed = on ? 2.4 : 0.8
      if (on) dust.visible = true
      state.dirty = true
    },
    setFov(v) {
      camera.fov = v
      camera.updateProjectionMatrix()
      state.dirty = true
    },
    setClip(v) {
      renderer.clippingPlanes = v == null ? [] : [new THREE.Plane(new THREE.Vector3(-1, 0, 0), v)]
      state.dirty = true
    },
    toggleGrid(v) {
      grid.visible = v ?? !grid.visible
      state.dirty = true
      return grid.visible
    },
    setWireframe(on) {
      state.wire = on
      if (!on) setWire(scene, false)
      state.dirty = true
    },
    reset() {
      camera.position.set(...(opts.camera || [10, 6, 12]))
      controls.target.set(...(opts.target || [0, 0, 0]))
      controls.autoRotate = false
      state.dirty = true
    },
    setAutoRotate: v => {
      controls.autoRotate = v
    },
    clear(group) {
      disposeTree(group)
      scene.remove(group)
    }
  }
}
