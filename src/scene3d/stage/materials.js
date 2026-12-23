export const eachMaterial = (root, fn) =>
  root.traverse(o => {
    if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => fn(m, o))
  })

export const setWire = (scene, on) =>
  eachMaterial(scene, (m, o) => {
    if (o.isMesh) m.wireframe = on
  })

export const disposeTree = root => {
  root.traverse(o => o.geometry && o.geometry.dispose())
  eachMaterial(root, m => m.dispose())
}
