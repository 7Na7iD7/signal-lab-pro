import * as THREE from 'three'
import { contourSegments } from '../tokens.js'

// Coloured iso-lines projected onto the floor under a surface.
export function addContours(g, it, { xi, yi, grid }, { b, nx, nz, W, ramp }) {
  const step = Math.max(1, Math.ceil(xi.length / 90))
  const stepY = Math.max(1, Math.ceil(yi.length / 90))
  const cg = []
  for (let r = 0; r < yi.length; r += stepY) {
    const rowv = []
    for (let c = 0; c < xi.length; c += step) rowv.push(grid[r][c])
    cg.push(rowv)
  }
  const cx = Math.ceil(xi.length / step)
  const cy = cg.length
  const px = i => nx(it.x[xi[Math.min(xi.length - 1, Math.round(i * step))]])
  const pz = j => nz(it.y[yi[Math.min(yi.length - 1, Math.round(j * stepY))]])
  const levels = []
  for (let k = 1; k <= 12; k++) levels.push(b.z[0] + ((b.z[1] - b.z[0]) * k) / 13)
  const segs = contourSegments(cg, cx, cy, levels, W, px, pz)
  const verts = []
  const cols = []
  for (const s of segs) {
    const c = ramp((s.lv - b.z[0]) / (b.z[1] - b.z[0]))
    for (const q of s.pos) {
      verts.push(q[0], 0.012, q[1])
      cols.push(c.r, c.g, c.b)
    }
  }
  if (verts.length) {
    const cgeo = new THREE.BufferGeometry()
    cgeo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3))
    cgeo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3))
    g.add(new THREE.LineSegments(cgeo, new THREE.LineBasicMaterial({ vertexColors: true })))
  }
}
