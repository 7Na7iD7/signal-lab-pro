import { useEffect, useRef, useState } from 'react'
import { createStage, cssColor, line, arrowAxis, textSprite } from './stage.js'
import { useLab } from '../app/store.js'

const LEN = 12
const WALL = 3

export default function Helix3D({ curves, height = 380, labels = ['t', 'Re', 'Im'], hint }) {
  const host = useRef(null)
  const stage = useRef(null)
  const group = useRef(null)
  const live = useRef({ n: 0, mark: null })
  const [failed, setFailed] = useState(false)
  const theme = useLab(s => s.theme)

  useEffect(() => {
    const st = createStage(host.current, { camera: [9.5, 5, 11], autoRotate: true })
    if (!st) {
      setFailed(true)
      return
    }
    stage.current = st
    const tick = (dt, t) => {
      const lv = live.current
      if (!lv.pts || !lv.mark) return
      const i = Math.floor(((t * 0.18) % 1) * (lv.pts.length - 1))
      const p = lv.pts[i]
      lv.mark.position.copy(p.main)
      lv.wallLine.geometry.setFromPoints([p.main, p.wall])
      lv.floorLine.geometry.setFromPoints([p.main, p.floor])
      lv.wallDot.position.copy(p.wall)
      lv.floorDot.position.copy(p.floor)
    }
    st.tickers.add(tick)
    return () => {
      st.dispose()
      stage.current = null
      group.current = null
    }
  }, [])

  useEffect(() => {
    const st = stage.current
    if (!st) return
    const { THREE } = st
    if (group.current) st.clear(group.current)
    const g = new THREE.Group()
    group.current = g
    const el = host.current
    const cHi = cssColor(el, 'hi')
    const cAxis = cssColor(el, 'axis')
    const cGrid = cssColor(el, 'grid')
    const cT3 = cssColor(el, 't3')

    let tMin = Infinity
    let tMax = -Infinity
    let R = 1e-9
    for (const c of curves) {
      tMin = Math.min(tMin, c.t[0])
      tMax = Math.max(tMax, c.t[c.t.length - 1])
      for (let i = 0; i < c.t.length; i++) R = Math.max(R, Math.abs(c.re[i]), Math.abs(c.im[i]))
    }
    const sx = LEN / (tMax - tMin)
    const sc = (WALL * 0.88) / R
    const X = t => (t - tMin) * sx - LEN / 2

    const wallMat = new THREE.MeshBasicMaterial({ color: cGrid, transparent: true, opacity: 0.35, side: THREE.DoubleSide })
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
    g.add(arrowAxis(THREE, new THREE.Vector3(-LEN / 2, -WALL - 0.2, 0), new THREE.Vector3(-LEN / 2, WALL + 0.5, 0), cAxis))
    g.add(arrowAxis(THREE, new THREE.Vector3(-LEN / 2, 0, -WALL - 0.2), new THREE.Vector3(-LEN / 2, 0, WALL + 0.5), cAxis))
    const l0 = textSprite(THREE, labels[0], cT3, 0.9)
    l0.position.set(LEN / 2 + 1.1, 0.1, 0)
    const l1 = textSprite(THREE, labels[1], cT3, 0.9)
    l1.position.set(-LEN / 2, WALL + 0.9, 0)
    const l2 = textSprite(THREE, labels[2], cT3, 0.9)
    l2.position.set(-LEN / 2, 0.3, WALL + 0.9)
    g.add(l0, l1, l2)

    let first = null
    for (const c of curves) {
      const color = cssColor(el, c.color || 'hi')
      const step = Math.max(1, Math.floor(c.t.length / 700))
      const main = []
      const wallP = []
      const floorP = []
      for (let i = 0; i < c.t.length; i += step) {
        const x = X(c.t[i])
        main.push(new THREE.Vector3(x, c.re[i] * sc, c.im[i] * sc))
        wallP.push(new THREE.Vector3(x, c.re[i] * sc, -WALL))
        floorP.push(new THREE.Vector3(x, -WALL, c.im[i] * sc))
      }
      if (!first) first = { main, wall: wallP, floor: floorP, color }
      if (c.ghost) {
        g.add(line(THREE, main, color, 0.55))
        continue
      }
      const curve = new THREE.CatmullRomCurve3(main)
      const tube = new THREE.Mesh(
        new THREE.TubeGeometry(curve, Math.min(900, main.length * 2), c.radius || 0.045, 7, false),
        new THREE.MeshStandardMaterial({ color, roughness: 0.35, metalness: 0.2, emissive: color, emissiveIntensity: 0.25 })
      )
      g.add(tube)
      g.add(line(THREE, wallP, color, 0.95))
      g.add(line(THREE, floorP, color, 0.5))
    }

    if (first) {
      const mark = new THREE.Mesh(new THREE.SphereGeometry(0.16, 20, 20), new THREE.MeshBasicMaterial({ color: 0xffffff }))
      const wallLine = line(THREE, [new THREE.Vector3(), new THREE.Vector3()], cHi, 0.6)
      const floorLine = line(THREE, [new THREE.Vector3(), new THREE.Vector3()], cHi, 0.35)
      const wallDot = new THREE.Mesh(new THREE.SphereGeometry(0.1, 14, 14), new THREE.MeshBasicMaterial({ color: first.color }))
      const floorDot = new THREE.Mesh(new THREE.SphereGeometry(0.08, 14, 14), new THREE.MeshBasicMaterial({ color: first.color }))
      g.add(mark, wallLine, floorLine, wallDot, floorDot)
      live.current = {
        mark,
        wallLine,
        floorLine,
        wallDot,
        floorDot,
        pts: first.main.map((p, i) => ({ main: p, wall: first.wall[i], floor: first.floor[i] }))
      }
    } else live.current = {}
    st.scene.add(g)
    st.invalidate()
  }, [curves, theme, labels[0], labels[1], labels[2]])

  return (
    <div className="scene" style={{ height }}>
      <div ref={host} style={{ position: 'absolute', inset: 0 }} />
      {failed && <div className="nogl">مرورگر شما WebGL را پشتیبانی نمی‌کند؛ نمایش سه‌بعدی در دسترس نیست.</div>}
      {!failed && <span className="hint">{hint || 'بکش تا بچرخد · چرخ ماوس: نزدیک و دور'}</span>}
      {!failed && (
        <div className="tools">
          <button className="btn sm" onClick={() => stage.current && stage.current.setAutoRotate(!stage.current.controls.autoRotate)}>
            چرخش خودکار
          </button>
        </div>
      )}
    </div>
  )
}
