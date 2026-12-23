import * as THREE from 'three'
import { cssColor } from './helpers.js'

// Optional bloom and anaglyph passes, loaded on demand.
export function createEffects({ renderer, scene, camera, container, state, invalidate }) {
  let composer = null
  let ana = null
  let bloomOn = false
  let anaOn = false
  const bg = () => {
    const on = bloomOn || anaOn,
      c = cssColor(container, 's0')
    scene.background = on ? c : null
    scene.fog = on ? new THREE.FogExp2(c, 0.006) : null
  }
  return {
    resize(w, h) {
      if (composer) composer.setSize(w, h)
      if (ana) ana.setSize(w, h)
    },
    render() {
      if (anaOn && ana) ana.render(scene, camera)
      else if (bloomOn && composer) composer.render()
      else renderer.render(scene, camera)
    },
    async setBloom(on) {
      if (on && !composer) {
        const [a, b, c, d] = await Promise.all([
          import('three/examples/jsm/postprocessing/EffectComposer.js'),
          import('three/examples/jsm/postprocessing/RenderPass.js'),
          import('three/examples/jsm/postprocessing/UnrealBloomPass.js'),
          import('three/examples/jsm/postprocessing/OutputPass.js')
        ])
        if (state.disposed) return
        const w = container.clientWidth,
          h = container.clientHeight
        composer = new a.EffectComposer(
          renderer,
          new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: 4 })
        )
        composer.addPass(new b.RenderPass(scene, camera))
        composer.addPass(new c.UnrealBloomPass(new THREE.Vector2(w, h), 0.3, 0.55, 0.88))
        composer.addPass(new d.OutputPass())
      }
      bloomOn = on
      bg()
      invalidate()
    },
    async setAnaglyph(on) {
      if (on && !ana) {
        const { AnaglyphEffect } = await import('three/examples/jsm/effects/AnaglyphEffect.js')
        if (state.disposed) return
        ana = new AnaglyphEffect(renderer)
        ana.setSize(container.clientWidth, container.clientHeight)
      }
      anaOn = on
      bg()
      invalidate()
    }
  }
}
