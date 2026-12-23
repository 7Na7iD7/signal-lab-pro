import * as THREE from 'three'

// Height-field mesh with its wireframe. Returns the sampled grid used by contours and slicing.
export function addSurface(g, L, it, { b, nx, ny, nz, W, ramp, wire }) {
  const sx = Math.max(1, Math.ceil(it.x.length / 160))
  const sy = Math.max(1, Math.ceil(it.y.length / 160))
  const xi = []
  const yi = []
  for (let i = 0; i < it.x.length; i += sx) xi.push(i)
  for (let j = 0; j < it.y.length; j += sy) yi.push(j)
  if (xi.length < 2 || yi.length < 2) return null
  const geo = new THREE.PlaneGeometry(W, W, xi.length - 1, yi.length - 1)
  const pos = geo.attributes.position
  const col = new Float32Array(pos.count * 3)
  const grid = []
  yi.forEach((j, r) => {
    const rowv = []
    xi.forEach((i, c) => {
      const k = r * xi.length + c
      const raw = it.z[j][i]
      const v = raw === null ? b.z[0] : raw
      rowv.push(v)
      pos.setXYZ(k, nx(it.x[i]), ny(v), nz(it.y[j]))
      const cc = ramp((v - b.z[0]) / (b.z[1] - b.z[0]))
      col.set([cc.r, cc.g, cc.b], k * 3)
    })
    grid.push(rowv)
  })
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3))
  geo.computeVertexNormals()
  const mat = new THREE.MeshPhysicalMaterial({
    vertexColors: true,
    side: THREE.DoubleSide,
    roughness: 0.36,
    metalness: 0.12,
    clearcoat: 0.55,
    clearcoatRoughness: 0.28
  })

  mat.onBeforeCompile = sh => {
    sh.fragmentShader = sh.fragmentShader.replace(
      '#include <opaque_fragment>',
      'outgoingLight += pow(1.0 - abs(dot(normalize(vNormal), normalize(vViewPosition))), 3.0) * vec3(0.25, 0.55, 0.9) * 0.55;\n#include <opaque_fragment>'
    )
  }
  const mesh = new THREE.Mesh(geo, mat)
  g.add(mesh)
  L.surfMeshes.push(mesh)
  g.add(
    new THREE.LineSegments(
      new THREE.WireframeGeometry(geo),
      new THREE.LineBasicMaterial({ color: 0x000000, transparent: true, opacity: wire || it.wire ? 0.45 : 0 })
    )
  )
  return { xi, yi, grid }
}
