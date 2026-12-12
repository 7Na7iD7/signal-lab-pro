import { useEffect, useRef, useState } from 'react'
import Toolbar3D from '../Toolbar3D.jsx'
import { createStage, cssColor, line, arrowAxis, textSprite } from '../stage.js'
import { useLab } from '../../app/store.js'
import { SIZE } from './size.jsx'

export default function ConvScene3D({ data, cursor, height = 400 }) {
  const host = useRef(null)
  const stage = useRef(null)
  const group = useRef(null)
  const live = useRef({})
  const cur = useRef(cursor)
  cur.current = cursor
  const [failed, setFailed] = useState(false)
  const theme = useLab(s => s.theme)

  useEffect(() => {
    const st = createStage(host.current, { camera: [-9, 8.5, 11], autoRotate: false })
    if (!st) {
      setFailed(true)
      return
    }
    stage.current = st
    const tick = () => {
      const lv = live.current
      if (lv.update) lv.update(cur.current)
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
    if (!st || !data) return
    const { THREE } = st
    if (group.current) st.clear(group.current)
    const g = new THREE.Group()
    group.current = g
    const el = host.current
    const cHi = cssColor(el, 'hi')
    const cRose = cssColor(el, 'rose')
    const cAmber = cssColor(el, 'amber')
    const cAxis = cssColor(el, 'axis')
    const cGrid = cssColor(el, 'grid')
    const cT3 = cssColor(el, 't3')

    const { tau, t, z, y, mode } = data
    const n = tau.length
    let zmax = 1e-9
    for (const row of z) for (let i = 0; i < n; i++) zmax = Math.max(zmax, Math.abs(row[i]))
    let ymax = 1e-9
    for (const v of y) ymax = Math.max(ymax, Math.abs(v))
    const H = 2.6
    const hs = H / zmax
    const hy = H / ymax
    const lo = tau[0]
    const hi = tau[n - 1]
    const X = v => ((v - lo) / (hi - lo) - 0.5) * SIZE
    const Z = v => ((v - t[0]) / (t[t.length - 1] - t[0]) - 0.5) * SIZE

    const floor = new THREE.GridHelper(SIZE, 14, cAxis, cGrid)
    floor.position.y = 0
    g.add(floor)
    g.add(arrowAxis(THREE, new THREE.Vector3(-SIZE / 2 - 0.3, 0, SIZE / 2 + 0.4), new THREE.Vector3(SIZE / 2 + 0.9, 0, SIZE / 2 + 0.4), cAxis))
    g.add(arrowAxis(THREE, new THREE.Vector3(SIZE / 2 + 0.4, 0, SIZE / 2 + 0.3), new THREE.Vector3(SIZE / 2 + 0.4, 0, -SIZE / 2 - 0.9), cAxis))
    const lt = textSprite(THREE, mode === 'dt' ? 'k' : 'τ', cT3, 0.9)
    lt.position.set(SIZE / 2 + 1.6, 0.2, SIZE / 2 + 0.4)
    const ln = textSprite(THREE, mode === 'dt' ? 'n' : 't', cT3, 0.9)
    ln.position.set(SIZE / 2 + 0.4, 0.2, -SIZE / 2 - 1.7)
    g.add(lt, ln)

    const sliceGeo = new THREE.PlaneGeometry(SIZE, H * 2.2)
    const slice = new THREE.Mesh(sliceGeo, new THREE.MeshBasicMaterial({ color: cAmber, transparent: true, opacity: 0.13, side: THREE.DoubleSide, depthWrite: false }))
    slice.position.y = H * 1.1 - H * 0.4
    g.add(slice)
    const cutLine = line(THREE, Array.from({ length: n }, (_, i) => new THREE.Vector3(X(tau[i]), 0.02, 0)), cAmber, 1)
    cutLine.material.linewidth = 2
    g.add(cutLine)

    const yPts = t.map((tv, j) => new THREE.Vector3(SIZE / 2 + 1.1, y[j] * hy, Z(tv)))
    g.add(line(THREE, yPts, cHi, 1))
    g.add(line(THREE, t.map((tv, j) => new THREE.Vector3(SIZE / 2 + 1.1, 0, Z(tv))), cAxis, 0.6))
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.17, 20, 20), new THREE.MeshBasicMaterial({ color: cAmber }))
    g.add(ball)
    const stem = line(THREE, [new THREE.Vector3(), new THREE.Vector3()], cAmber, 0.8)
    g.add(stem)

    let update
    if (mode === 'dt') {
      const box = new THREE.BoxGeometry(1, 1, 1)
      const mat = new THREE.MeshStandardMaterial({ roughness: 0.45, metalness: 0.15 })
      const total = n * t.length
      const inst = new THREE.InstancedMesh(box, mat, total)
      const cell = SIZE / n
      const m4 = new THREE.Matrix4()
      const color = new THREE.Color()
      const base = new Float32Array(total)
      let idx = 0
      for (let j = 0; j < t.length; j++) {
        for (let i = 0; i < n; i++) {
          const v = z[j][i] * hs
          base[idx] = v
          const h = Math.max(Math.abs(v), 0.0001)
          m4.compose(new THREE.Vector3(X(tau[i]), v / 2, Z(t[j])), new THREE.Quaternion(), new THREE.Vector3(cell * 0.78, h, (SIZE / t.length) * 0.78))
          inst.setMatrixAt(idx, m4)
          inst.setColorAt(idx, color.copy(Math.abs(z[j][i]) < 1e-12 ? cGrid : z[j][i] > 0 ? cHi : cRose))
          idx++
        }
      }
      g.add(inst)
      let lastRow = -1
      update = c => {
        const j = Math.max(0, Math.min(t.length - 1, Math.round(c.index)))
        const zz = Z(t[j])
        slice.position.z = zz
        cutLine.position.z = zz
        ball.position.set(SIZE / 2 + 1.1, y[j] * hy, zz)
        stem.geometry.setFromPoints([new THREE.Vector3(SIZE / 2 + 1.1, 0, zz), ball.position])
        if (j !== lastRow) {
          let k = 0
          for (let jj = 0; jj < t.length; jj++) {
            for (let i = 0; i < n; i++) {
              const val = z[jj][i]
              const c0 = Math.abs(val) < 1e-12 ? cGrid : val > 0 ? cHi : cRose
              inst.setColorAt(k++, jj === j && Math.abs(val) >= 1e-12 ? color.copy(cAmber) : c0)
            }
          }
          inst.instanceColor.needsUpdate = true
          lastRow = j
        }
      }
    } else {
      const geo = new THREE.PlaneGeometry(SIZE, SIZE, n - 1, t.length - 1)
      geo.rotateX(-Math.PI / 2)
      const pos = geo.attributes.position
      const colors = new Float32Array(pos.count * 3)
      const col = new THREE.Color()
      for (let j = 0; j < t.length; j++) {
        for (let i = 0; i < n; i++) {
          const k = j * n + i
          const val = z[j][i]
          pos.setXYZ(k, X(tau[i]), val * hs, Z(t[j]))
          const a = Math.min(1, Math.abs(val) / zmax)
          col.copy(val >= 0 ? cHi : cRose).lerp(new THREE.Color(0x0a0f18), 0.55 - 0.5 * a)
          colors.set([col.r, col.g, col.b], k * 3)
        }
      }
      geo.setAttribute('color', new THREE.BufferAttribute(colors, 3))
      geo.computeVertexNormals()
      const mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.55, metalness: 0.1 }))
      g.add(mesh)
      const wire = new THREE.LineSegments(new THREE.WireframeGeometry(geo), new THREE.LineBasicMaterial({ color: cGrid, transparent: true, opacity: 0.25 }))
      g.add(wire)
      update = c => {
        const j = Math.max(0, Math.min(t.length - 1, Math.round(c.index)))
        const zz = Z(t[j])
        slice.position.z = zz
        const pts = []
        for (let i = 0; i < n; i++) pts.push(new THREE.Vector3(X(tau[i]), z[j][i] * hs + 0.03, zz))
        cutLine.geometry.setFromPoints(pts)
        cutLine.position.z = 0
        ball.position.set(SIZE / 2 + 1.1, y[j] * hy, zz)
        stem.geometry.setFromPoints([new THREE.Vector3(SIZE / 2 + 1.1, 0, zz), ball.position])
      }
    }
    live.current = { update }
    update(cur.current)
    st.scene.add(g)
    st.invalidate()
  }, [data, theme])

  return (
    <div className="scene" style={{ height }}>
      <div ref={host} style={{ position: 'absolute', inset: 0 }} />
      {failed && <div className="nogl">مرورگر شما WebGL را پشتیبانی نمی‌کند؛ نمایش سه‌بعدی در دسترس نیست.</div>}
      {!failed && <Toolbar3D stage={stage} />}
      {!failed && (
        <span className="hint">
          ارتفاع = x · h(جابه‌جا‌شده) ؛ مجموع هر برش (صفحه‌ی کهربایی) همان y در منحنی آبی کنار صحنه است
        </span>
      )}
    </div>
  )
}
