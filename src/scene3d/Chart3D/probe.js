import * as THREE from 'three'

// Shows the value under the pointer on any surface. Returns a cleanup function.
export function attachProbe(st, live, setProbe) {
  let raf = 0
  const onMove = e => {
    const L = live.current
    if (!L.surfMeshes || !L.surfMeshes.length) return
    if (raf) return
    raf = requestAnimationFrame(() => {
      raf = 0
      const r = st.renderer.domElement.getBoundingClientRect()
      const ndc = new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1)
      const rc = new THREE.Raycaster()
      rc.setFromCamera(ndc, st.camera)
      const hit = rc.intersectObjects(L.surfMeshes, false)[0]
      if (!hit) {
        L.marker && (L.marker.visible = false)
        setProbe(null)
        st.invalidate()
        return
      }
      const p = hit.point
      L.marker.visible = true
      L.marker.position.copy(p)
      L.drop.geometry.setFromPoints([new THREE.Vector3(p.x, 0, p.z), p])
      L.drop.visible = true
      setProbe(L.toData(p))
      st.invalidate()
    })
  }
  const el = st.renderer.domElement
  el.addEventListener('pointermove', onMove)
  return () => {
    el.removeEventListener('pointermove', onMove)
    if (raf) cancelAnimationFrame(raf)
  }
}
