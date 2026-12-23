import * as THREE from 'three'

// Drag to rotate, hover to tilt.
export function trackPointer(canvas, onDrag) {
  const offset = { x: 0, y: 0 }
  const pointer = { x: 0, y: 0 }
  let drag = null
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
    onDrag()
  }
  const up = () => (drag = null)
  canvas.style.touchAction = 'pan-y'
  canvas.addEventListener('pointerdown', down)
  canvas.addEventListener('pointermove', move)
  canvas.addEventListener('pointerup', up)
  canvas.addEventListener('pointercancel', up)
  const dispose = () => {
    canvas.removeEventListener('pointerdown', down)
    canvas.removeEventListener('pointermove', move)
    canvas.removeEventListener('pointerup', up)
    canvas.removeEventListener('pointercancel', up)
  }
  return { offset, pointer, dispose }
}
