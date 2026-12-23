import * as THREE from 'three'
import { arrowAxis, textSprite } from '../stage/index.js'

export const LEN = 12
export const WALL = 3
// Back wall, floor and labelled axes.
export function addRoom(g, { labels, cAxis, cGrid, cT3 }) {
  const wallMat = new THREE.MeshBasicMaterial({
    color: cGrid,
    transparent: true,
    opacity: 0.35,
    side: THREE.DoubleSide
  })
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(LEN, WALL * 2), wallMat)
  wall.position.set(0, 0, -WALL)
  g.add(wall)
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(LEN, WALL * 2), wallMat)
  floor.rotation.x = -Math.PI / 2
  floor.position.set(0, -WALL, 0)
  g.add(floor)
  const grid = new THREE.GridHelper(LEN, 12, cAxis, cGrid)
  grid.position.y = -WALL
  grid.scale.z = (WALL * 2) / LEN
  g.add(grid)

  g.add(arrowAxis(THREE, new THREE.Vector3(-LEN / 2 - 0.4, 0, 0), new THREE.Vector3(LEN / 2 + 0.6, 0, 0), cAxis))
  g.add(
    arrowAxis(THREE, new THREE.Vector3(-LEN / 2, -WALL - 0.2, 0), new THREE.Vector3(-LEN / 2, WALL + 0.5, 0), cAxis)
  )
  g.add(
    arrowAxis(THREE, new THREE.Vector3(-LEN / 2, 0, -WALL - 0.2), new THREE.Vector3(-LEN / 2, 0, WALL + 0.5), cAxis)
  )
  const l0 = textSprite(THREE, labels[0], cT3, 0.9)
  l0.position.set(LEN / 2 + 1.1, 0.1, 0)
  const l1 = textSprite(THREE, labels[1], cT3, 0.9)
  l1.position.set(-LEN / 2, WALL + 0.9, 0)
  const l2 = textSprite(THREE, labels[2], cT3, 0.9)
  l2.position.set(-LEN / 2, 0.3, WALL + 0.9)
  g.add(l0, l1, l2)
}
