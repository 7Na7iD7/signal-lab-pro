import { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { createStage, cssColor, line, textSprite } from './stage.js'
import Toolbar3D from './Toolbar3D.jsx'
import { Seg, Toggle } from '../components/ui.jsx'
import { useLab } from '../app/store.js'
import { num } from '../engine/format.js'

const TOKENS = new Set(['hi', 'amber', 'rose', 'green', 'violet', 'txt', 't3'])

export const CMAPS = {
  viridis: ['#440154', '#3b528b', '#21908d', '#5dc863', '#fde725'],
  plasma: ['#0d0887', '#6a00a8', '#b12a90', '#e16462', '#fca636', '#f0f921'],
  turbo: ['#30123b', '#4662d7', '#36aaf9', '#1ae4b6', '#72fe5e', '#c7ef34', '#faba39', '#f66b19', '#ca2a04', '#7a0403'],
  coolwarm: ['#3b4cc0', '#8db0fe', '#dddddd', '#f4987a', '#b40426'],
  ice: ['#0a1f44', '#1565c0', '#4fc3f7', '#e1f5fe', '#ffffff']
}

const CMAP_OPTIONS = [
  { value: 'viridis', label: 'Viridis' },
  { value: 'plasma', label: 'Plasma' },
  { value: 'turbo', label: 'Turbo' },
  { value: 'coolwarm', label: 'Coolwarm' },
  { value: 'ice', label: 'Ice' }
]

function makeRamp(name) {
  const stops = (CMAPS[name] || CMAPS.viridis).map(c => new THREE.Color(c))
  return v => {
    const x = Math.min(0.9999, Math.max(0, v)) * (stops.length - 1)
    const i = Math.floor(x)
    return stops[i].clone().lerp(stops[i + 1], x - i)
  }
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

function contourSegments(grid, nxg, nyg, levels, W, nxf, nzf) {
  const out = []
  const P = (i, j) => [nxf(i), nzf(j)]
  for (const lv of levels) {
    const pos = []
    for (let j = 0; j < nyg - 1; j++) {
      for (let i = 0; i < nxg - 1; i++) {
        const v = [grid[j][i], grid[j][i + 1], grid[j + 1][i + 1], grid[j + 1][i]]
        const c = [
          [i, j],
          [i + 1, j],
          [i + 1, j + 1],
          [i, j + 1]
        ]
        const pts = []
        for (let e = 0; e < 4; e++) {
          const a = v[e]
          const b2 = v[(e + 1) % 4]
          if ((a - lv) * (b2 - lv) < 0) {
            const t = (lv - a) / (b2 - a)
            const A = c[e]
            const B = c[(e + 1) % 4]
            pts.push(P(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t))
          }
        }
        if (pts.length >= 2) pos.push(pts[0], pts[1])
        if (pts.length === 4) pos.push(pts[2], pts[3])
      }
    }
    out.push({ lv, pos })
  }
  return out
}

export default function Chart3D({ items, labels = {}, height = 400 }) {
  const host = useRef(null)
  const stage = useRef(null)
  const group = useRef(null)
  const live = useRef({})
  const anim = useRef({ playing: false, p: 1 })
  const [failed, setFailed] = useState(false)
  const theme = useLab(s => s.theme)
  const [cmap, setCmap] = useState('viridis')
  const [wire, setWire] = useState(false)
  const [contours, setContours] = useState(true)
  const [slice, setSlice] = useState(0)
  const [probe, setProbe] = useState(null)
  const [playing, setPlaying] = useState(false)
  const [prog, setProg] = useState(1)
  const key = useMemo(() => items, [items])
  const hasSurf = items.some(i => i.kind === 'surf')
  const hasLine = items.some(i => i.kind === 'line')
  const ramp = useMemo(() => makeRamp(cmap), [cmap])
  const bar = `linear-gradient(to top, ${CMAPS[cmap].join(',')})`
  const zr = useMemo(() => bounds(items).z, [items])

  useEffect(() => {
    const st = createStage(host.current, { camera: [9, 7, 11], target: [0, 2, 0], autoRotate: false })
    if (!st) {
      setFailed(true)
      return
    }
    stage.current = st
    st.tickers.add(dt => {
      const a = anim.current
      if (a.playing) {
        a.p += dt * 0.18
        if (a.p > 1.08) a.p = 0
        live.current.reveal && live.current.reveal(Math.min(1, a.p))
        st.invalidate()
      }
    })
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
        const mesh = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.36, metalness: 0.12, clearcoat: 0.55, clearcoatRoughness: 0.28 }))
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

  return (
    <div className="chart3d">
      <div className="scene" style={{ height }}>
        <div ref={host} style={{ position: 'absolute', inset: 0 }} />
        {failed && <div className="nogl">مرورگر شما WebGL را پشتیبانی نمی‌کند؛ نمایش سه‌بعدی در دسترس نیست.</div>}
        {!failed && <Toolbar3D stage={stage} />}
        {!failed && <span className="hint">بکش: چرخش · چرخ ماوس: زوم · کلیک راست: جابه‌جایی · ماوس روی سطح: مقدار نقطه</span>}
        {probe && (
          <div className="probe lt">
            <span>
              {labels.x || 'x'} = {num(probe.x, 3)}
            </span>
            <span>
              {labels.y || 'y'} = {num(probe.y, 3)}
            </span>
            <b>
              {labels.z || 'z'} = {num(probe.z, 3)}
            </b>
          </div>
        )}
        {hasSurf && !failed && (
          <div className="cbar">
            <small className="lt">{fmt(zr[1])}</small>
            <i style={{ background: bar }} />
            <small className="lt">{fmt(zr[0])}</small>
          </div>
        )}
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
      {!failed && (hasSurf || hasLine) && (
        <div className="s3ctl">
          {hasSurf && (
            <>
              <Seg value={cmap} options={CMAP_OPTIONS} onChange={setCmap} />
              <Toggle checked={wire} onChange={setWire}>
                مش
              </Toggle>
              <Toggle checked={contours} onChange={setContours}>
                خطوط تراز
              </Toggle>
              <label className="mini">
                <span>برش {slice > 0 && live.current.sliceY !== undefined ? `· y=${num(live.current.sliceY, 2)}` : ''}</span>
                <input type="range" min="0" max="1" step="0.01" value={slice} onChange={e => setSlice(parseFloat(e.target.value))} />
              </label>
            </>
          )}
          {hasLine && (
            <>
              <button className="btn sm" onClick={togglePlay}>
                {playing ? 'توقف' : 'رسم انیمیشنی'}
              </button>
              <label className="mini">
                <span>پیشروی</span>
                <input type="range" min="0.02" max="1" step="0.005" value={prog} onChange={e => scrub(parseFloat(e.target.value))} />
              </label>
            </>
          )}
        </div>
      )}
    </div>
  )
}
