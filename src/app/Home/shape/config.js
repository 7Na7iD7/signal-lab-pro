import * as THREE from 'three'

export const LINES = 72
export const STEPS = 220
export const PALETTES = {
  dark: { c: ['#ffc15a', '#46b4ff', '#8b6cff'], line: 0.55, dot: 0.6, blending: THREE.AdditiveBlending },
  light: { c: ['#e06c00', '#1f5ae0', '#7c3aed'], line: 0.75, dot: 0.8, blending: THREE.NormalBlending }
}
export const VIEWS = {
  sinc: { w: [1, 0, 0], pitch: 0.2, yaw: 0.6 },
  packet: { w: [0, 1, 0], pitch: -0.1, yaw: -0.42 },
  torus: { w: [0, 0, 1], pitch: 0.34, yaw: 0 }
}
