import * as THREE from 'three'
import { line, textSprite } from '../../stage/index.js'
import { fmt } from '../tokens.js'

// Bounding box, floor grid, axis labels and the hover marker.
export function addFrame(g, L, { b, labels, W, Hh, cAxis, cGrid, cT3, cAmber }) {
  const box = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(W, Hh, W)),
    new THREE.LineBasicMaterial({ color: cAxis, transparent: true, opacity: 0.7 })
  )
  box.position.y = Hh / 2
  g.add(box)
  g.add(new THREE.GridHelper(W, 8, cAxis, cGrid))

  const tag = (text, x, y, z, s = 0.62) => {
    const sp = textSprite(THREE, text, cT3, s)
    sp.position.set(x, y, z)
    g.add(sp)
  }
  tag(labels.x || 'x', 0, -0.35, W / 2 + 0.9, 0.8)
  tag(labels.y || 'y', W / 2 + 0.9, -0.35, 0, 0.8)
  tag(labels.z || 'z', -W / 2 - 0.5, Hh + 0.4, -W / 2, 0.8)
  tag(fmt(b.x[0]), -W / 2, -0.3, W / 2 + 0.5)
  tag(fmt(b.x[1]), W / 2, -0.3, W / 2 + 0.5)
  tag(fmt(b.y[0]), W / 2 + 0.6, -0.3, -W / 2)
  tag(fmt(b.y[1]), W / 2 + 0.6, -0.3, W / 2)
  tag(fmt(b.z[0]), -W / 2 - 0.6, 0, -W / 2)
  tag(fmt(b.z[1]), -W / 2 - 0.6, Hh, -W / 2)

  L.marker = new THREE.Mesh(new THREE.SphereGeometry(0.14, 18, 18), new THREE.MeshBasicMaterial({ color: 0xffffff }))
  L.marker.visible = false
  L.drop = line(THREE, [new THREE.Vector3(), new THREE.Vector3()], cAmber, 0.9)
  L.drop.visible = false
  g.add(L.marker, L.drop)
}
