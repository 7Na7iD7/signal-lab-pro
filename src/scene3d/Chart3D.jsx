import { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { createStage, cssColor, line, textSprite } from './stage.js'
import { useLab } from '../app/store.js'

const TOKENS = new Set(['hi', 'amber', 'rose', 'green', 'violet', 'txt', 't3'])
const STOPS = ['#440154', '#3b528b', '#21908d', '#5dc863', '#fde725'].map(c => new THREE.Color(c))

function ramp(v) {
  const x = Math.min(0.9999, Math.max(0, v)) * (STOPS.length - 1)
  const i = Math.floor(x)
  return STOPS[i].clone().lerp(STOPS[i + 1], x - i)
}

function colorOf(el, name) {
  if (TOKENS.has(name)) return cssColor(el, name)
  try {
    return new THREE.Color(name)
  } catch {
    return cssColor(el, 'hi')
  }
}

function bounds(items) {
  const b = { x: [Infinity, -Infinity], y: [Infinity, -Infinity], z: [Infinity, -Infinity] }
  const take = (k, arr) => {
    for (const v of arr) {
      if (v === null || v === undefined) continue
      b[k][0] = Math.min(b[k][0], v)
      b[k][1] = Math.max(b[k][1], v)
    }
  }
  for (const it of items) {
    take('x', it.x)
    take('y', it.y)
    if (it.kind === 'surf') for (const row of it.z) take('z', row)
    else take('z', it.z)
  }
  for (const k of ['x', 'y', 'z']) {
    if (!Number.isFinite(b[k][0])) b[k] = [0, 1]
    if (b[k][1] - b[k][0] < 1e-12) b[k] = [b[k][0] - 0.5, b[k][1] + 0.5]
  }
  return b
}

const fmt = v => (Math.abs(v) >= 1e4 || (v !== 0 && Math.abs(v) < 1e-2) ? v.toExponential(1) : String(+v.toFixed(2)))

export default function Chart3D({ items, labels = {}, height = 400 }) {
  const host = useRef(null)
  const stage = useRef(null)
  const group = useRef(null)
  const [failed, setFailed] = useState(false)
  const theme = useLab(s => s.theme)
  const key = useMemo(() => items, [items])

  useEffect(() => {
    const st = createStage(host.current, { camera: [9, 7, 11], target: [0, 2, 0], autoRotate: false })
    if (!st) {
      setFailed(true)
      return
    }
    stage.current = st
    return () => {
      st.dispose()
      stage.current = null
      group.current = null
    }
  }, [])

  useEffect(() => {
    const st = stage.current
    if (!st) return
    if (group.current) st.clear(group.current)
    const g = new THREE.Group()
    group.current = g
    const el = host.current
    const cAxis = cssColor(el, 'axis')
    const cGrid = cssColor(el, 'grid')
    const cT3 = cssColor(el, 't3')
    const W = 8
    const Hh = 5
    const b = bounds(items)
    const nx = v => ((v - b.x[0]) / (b.x[1] - b.x[0])) * W - W / 2
    const nz = v => ((v - b.y[0]) / (b.y[1] - b.y[0])) * W - W / 2
    const ny = v => ((v - b.z[0]) / (b.z[1] - b.z[0])) * Hh

    const box = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(W, Hh, W)), new THREE.LineBasicMaterial({ color: cAxis, transparent: true, opacity: 0.7 }))
    box.position.y = Hh / 2
    g.add(box)
    const grid = new THREE.GridHelper(W, 8, cAxis, cGrid)
    g.add(grid)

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

    for (const it of items) {
      if (it.kind === 'surf') {
        const sx = Math.max(1, Math.ceil(it.x.length / 160))
        const sy = Math.max(1, Math.ceil(it.y.length / 160))
        const xi = []
        const yi = []
        for (let i = 0; i < it.x.length; i += sx) xi.push(i)
        for (let j = 0; j < it.y.length; j += sy) yi.push(j)
        const geo = new THREE.PlaneGeometry(W, W, xi.length - 1, yi.length - 1)
        const pos = geo.attributes.position
        const col = new Float32Array(pos.count * 3)
        yi.forEach((j, r) => {
          xi.forEach((i, c) => {
            const k = r * xi.length + c
            const raw = it.z[j][i]
            const v = raw === null ? b.z[0] : raw
            pos.setXYZ(k, nx(it.x[i]), ny(v), nz(it.y[j]))
            const cc = ramp((v - b.z[0]) / (b.z[1] - b.z[0]))
            col.set([cc.r, cc.g, cc.b], k * 3)
          })
        })
        geo.setAttribute('color', new THREE.BufferAttribute(col, 3))
        geo.computeVertexNormals()
        g.add(new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.5, metalness: 0.1 })))
        g.add(new THREE.LineSegments(new THREE.WireframeGeometry(geo), new THREE.LineBasicMaterial({ color: 0x000000, transparent: true, opacity: it.wire ? 0.5 : 0.07 })))
        continue
      }
      const pts = []
      for (let i = 0; i < it.x.length; i++) {
        if (it.x[i] === null || it.y[i] === null || it.z[i] === null) continue
        pts.push(new THREE.Vector3(nx(it.x[i]), ny(it.z[i]), nz(it.y[i])))
      }
      const color = colorOf(el, it.color)
      if (it.kind === 'points') {
        const geo = new THREE.BufferGeometry().setFromPoints(pts)
        g.add(new THREE.Points(geo, new THREE.PointsMaterial({ color, size: 0.14, sizeAttenuation: true })))
      } else if (pts.length > 1) {
        g.add(line(THREE, pts, color, 1))
        if (pts.length < 1200) {
          const tube = new THREE.Mesh(
            new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), Math.min(1500, pts.length * 2), 0.035, 6, false),
            new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.3, roughness: 0.4 })
          )
          g.add(tube)
        }
      }
    }
    st.scene.add(g)
    st.invalidate()
  }, [key, theme, labels.x, labels.y, labels.z])

  const names = items.filter(i => i.label)

  return (
    <div className="scene" style={{ height }}>
      <div ref={host} style={{ position: 'absolute', inset: 0 }} />
      {failed && <div className="nogl">مرورگر شما WebGL را پشتیبانی نمی‌کند؛ نمایش سه‌بعدی در دسترس نیست.</div>}
      {!failed && <span className="hint">بکش تا بچرخد · چرخ ماوس: نزدیک و دور · کلیک راست: جابه‌جایی</span>}
      {names.length > 0 && (
        <div className="legend">
          {names.map((n, i) => (
            <span key={i}>
              <i style={{ background: `var(--${n.color}, ${n.color})` }} />
              {n.label}
            </span>
          ))}
        </div>
      )}
    </div>
  )
}
