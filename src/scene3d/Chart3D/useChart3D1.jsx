import { useEffect } from 'react'
import * as THREE from 'three'
import { cssColor } from '../stage.js'
import { bounds } from './tokens.jsx'
import { textSprite } from '../stage.js'
import { fmt } from './tokens.jsx'
import { line } from '../stage.js'
import { contourSegments } from './tokens.jsx'
import { colorOf } from './tokens.jsx'

export default function useChart3D1({ stage, group, host, items, live, labels, ramp, wire, contours, anim, slice, key, theme, setPlaying, setProg, playing }) {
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
    const cAmber = cssColor(el, 'amber')
    const W = 8
    const Hh = 5
    const b = bounds(items)
    const nx = v => ((v - b.x[0]) / (b.x[1] - b.x[0])) * W - W / 2
    const nz = v => ((v - b.y[0]) / (b.y[1] - b.y[0])) * W - W / 2
    const ny = v => ((v - b.z[0]) / (b.z[1] - b.z[0])) * Hh
    const L = { surfMeshes: [], reveals: [] }
    live.current = L
    L.toData = p => ({
      x: b.x[0] + ((p.x + W / 2) / W) * (b.x[1] - b.x[0]),
      y: b.y[0] + ((p.z + W / 2) / W) * (b.y[1] - b.y[0]),
      z: b.z[0] + (p.y / Hh) * (b.z[1] - b.z[0])
    })

    const box = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(W, Hh, W)), new THREE.LineBasicMaterial({ color: cAxis, transparent: true, opacity: 0.7 }))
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

    for (const it of items) {
      if (it.kind === 'surf') {
        const sx = Math.max(1, Math.ceil(it.x.length / 160))
        const sy = Math.max(1, Math.ceil(it.y.length / 160))
        const xi = []
        const yi = []
        for (let i = 0; i < it.x.length; i += sx) xi.push(i)
        for (let j = 0; j < it.y.length; j += sy) yi.push(j)
        if (xi.length < 2 || yi.length < 2) continue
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
        const mat = new THREE.MeshPhysicalMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.36, metalness: 0.12, clearcoat: 0.55, clearcoatRoughness: 0.28 })

        mat.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight += pow(1.0 - abs(dot(normalize(vNormal), normalize(vViewPosition))), 3.0) * vec3(0.25, 0.55, 0.9) * 0.55;\n#include <opaque_fragment>') }
        const mesh = new THREE.Mesh(geo, mat)
        g.add(mesh)
        L.surfMeshes.push(mesh)
        g.add(new THREE.LineSegments(new THREE.WireframeGeometry(geo), new THREE.LineBasicMaterial({ color: 0x000000, transparent: true, opacity: wire || it.wire ? 0.45 : 0 })))

        if (contours) {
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

        const sliceGroup = new THREE.Group()
        const plane = new THREE.Mesh(new THREE.PlaneGeometry(W, Hh), new THREE.MeshBasicMaterial({ color: cAmber, transparent: true, opacity: 0.12, side: THREE.DoubleSide, depthWrite: false }))
        plane.position.y = Hh / 2
        const cut = line(THREE, [new THREE.Vector3(), new THREE.Vector3()], cAmber, 1)
        sliceGroup.add(plane, cut)
        sliceGroup.visible = false
        g.add(sliceGroup)
        L.updateSlice = f => {
          if (f <= 0) {
            sliceGroup.visible = false
            return
          }
          const r = Math.min(yi.length - 1, Math.round(f * (yi.length - 1)))
          const zz = nz(it.y[yi[r]])
          plane.position.z = zz
          const pts = []
          for (let c = 0; c < xi.length; c++) pts.push(new THREE.Vector3(nx(it.x[xi[c]]), ny(grid[r][c]) + 0.02, zz))
          cut.geometry.setFromPoints(pts)
          sliceGroup.visible = true
          L.sliceY = it.y[yi[r]]
        }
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
        const ln = line(THREE, pts, color, 1)
        g.add(ln)
        const shadow = line(THREE, pts.map(p => new THREE.Vector3(p.x, 0.01, p.z)), color, 0.35)
        g.add(shadow)
        let tube = null
        if (pts.length < 2500) {
          tube = new THREE.Mesh(
            new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), Math.min(2400, pts.length * 2), 0.035, 6, false),
            new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.4, roughness: 0.35 })
          )
          g.add(tube)
        }
        const head = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 16), new THREE.MeshBasicMaterial({ color: 0xffffff }))
        head.visible = false
        g.add(head)
        const total = pts.length
        const idxTotal = tube ? tube.geometry.index.count : 0
        L.reveals.push(f => {
          const k = Math.max(2, Math.round(f * total))
          ln.geometry.setDrawRange(0, k)
          shadow.geometry.setDrawRange(0, k)
          if (tube) tube.geometry.setDrawRange(0, Math.round((idxTotal * k) / total / 3) * 3)
          head.visible = f < 1
          head.position.copy(pts[Math.min(total - 1, k - 1)])
        })
      }
    }
    L.reveal = f => L.reveals.forEach(r => r(f))
    L.reveal(anim.current.p)
    L.updateSlice && L.updateSlice(slice)
    st.scene.add(g)
    st.invalidate()
  }, [key, theme, wire, contours, ramp, labels.x, labels.y, labels.z])

  useEffect(() => {
    const L = live.current
    if (L.updateSlice) L.updateSlice(slice)
    stage.current && stage.current.invalidate()
  }, [slice])

  const togglePlay = () => {
    const a = anim.current
    a.playing = !a.playing
    if (a.playing && a.p >= 1) a.p = 0
    setPlaying(a.playing)
  }

  const scrub = v => {
    const a = anim.current
    a.playing = false
    a.p = v
    setPlaying(false)
    setProg(v)
    live.current.reveal && live.current.reveal(v)
    stage.current && stage.current.invalidate()
  }

  useEffect(() => {
    if (!playing) return
    const id = setInterval(() => setProg(anim.current.p > 1 ? 1 : anim.current.p), 120)
    return () => clearInterval(id)
  }, [playing])

  const names = items.filter(i => i.label)
  return { togglePlay, scrub, names }
}
