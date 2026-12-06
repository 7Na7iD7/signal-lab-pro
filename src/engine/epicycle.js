const TAU = Math.PI * 2

export function resample(points, M) {
  const pts = points.slice()
  const first = pts[0]
  const last = pts[pts.length - 1]
  if (Math.hypot(first.x - last.x, first.y - last.y) > 1e-9) pts.push({ x: first.x, y: first.y })
  const cum = [0]
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y))
  const total = cum[cum.length - 1]
  if (total < 1e-9) return Array.from({ length: M }, () => ({ x: first.x, y: first.y }))
  const out = []
  let j = 1
  for (let m = 0; m < M; m++) {
    const s = (total * m) / M
    while (j < cum.length - 1 && cum[j] < s) j++
    const seg = cum[j] - cum[j - 1]
    const f = seg > 0 ? (s - cum[j - 1]) / seg : 0
    out.push({ x: pts[j - 1].x + (pts[j].x - pts[j - 1].x) * f, y: pts[j - 1].y + (pts[j].y - pts[j - 1].y) * f })
  }
  return out
}

export function center(points) {
  let sx = 0
  let sy = 0
  let minx = Infinity
  let maxx = -Infinity
  let miny = Infinity
  let maxy = -Infinity
  for (const p of points) {
    sx += p.x
    sy += p.y
    minx = Math.min(minx, p.x)
    maxx = Math.max(maxx, p.x)
    miny = Math.min(miny, p.y)
    maxy = Math.max(maxy, p.y)
  }
  const span = Math.max(maxx - minx, maxy - miny) || 1
  const cx = (minx + maxx) / 2
  const cy = (miny + maxy) / 2
  return points.map(p => ({ x: ((p.x - cx) / span) * 2, y: ((p.y - cy) / span) * 2 }))
}

export function dft(points, K) {
  const M = points.length
  const out = []
  for (let k = -K; k <= K; k++) {
    let re = 0
    let im = 0
    for (let m = 0; m < M; m++) {
      const th = (-TAU * k * m) / M
      const c = Math.cos(th)
      const s = Math.sin(th)
      re += points[m].x * c - points[m].y * s
      im += points[m].x * s + points[m].y * c
    }
    out.push({ k, re: re / M, im: im / M, r: Math.hypot(re, im) / M, ph: Math.atan2(im, re) })
  }
  return out
}

export function sortTerms(coefs) {
  const dc = coefs.find(c => c.k === 0)
  const rest = coefs.filter(c => c.k !== 0).sort((a, b) => b.r - a.r)
  return [dc, ...rest]
}

export function chainAt(terms, count, u) {
  let x = 0
  let y = 0
  const out = [{ x: 0, y: 0, r: 0, k: 0 }]
  const n = Math.min(count, terms.length)
  for (let i = 0; i < n; i++) {
    const c = terms[i]
    const th = TAU * c.k * u
    const re = c.re * Math.cos(th) - c.im * Math.sin(th)
    const im = c.re * Math.sin(th) + c.im * Math.cos(th)
    x += re
    y += im
    out.push({ x, y, r: c.r, k: c.k })
  }
  return out
}

export function tipAt(terms, count, u) {
  const ch = chainAt(terms, count, u)
  return ch[ch.length - 1]
}

export function reconstruct(terms, count, samples) {
  const out = []
  for (let i = 0; i < samples; i++) {
    const p = tipAt(terms, count, i / samples)
    out.push({ x: p.x, y: p.y })
  }
  return out
}

export function rmsError(a, b) {
  let s = 0
  for (let i = 0; i < a.length; i++) s += (a[i].x - b[i].x) ** 2 + (a[i].y - b[i].y) ** 2
  return Math.sqrt(s / a.length)
}

const poly = (verts, per) => {
  const out = []
  for (let i = 0; i < verts.length; i++) {
    const a = verts[i]
    const b = verts[(i + 1) % verts.length]
    for (let j = 0; j < per; j++) out.push({ x: a.x + ((b.x - a.x) * j) / per, y: a.y + ((b.y - a.y) * j) / per })
  }
  return out
}

const param = (fn, n = 600) => Array.from({ length: n }, (_, i) => fn((TAU * i) / n))

export const SHAPES = [
  {
    id: 'heart',
    name: 'قلب',
    points: () =>
      param(t => ({
        x: 16 * Math.sin(t) ** 3,
        y: 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)
      }))
  },
  {
    id: 'star',
    name: 'ستاره',
    points: () => {
      const v = []
      for (let i = 0; i < 5; i++) {
        const a = Math.PI / 2 + (i * 4 * Math.PI) / 5
        v.push({ x: Math.cos(a), y: Math.sin(a) })
      }
      return poly(v, 120)
    }
  },
  {
    id: 'infinity',
    name: 'بی‌نهایت',
    points: () =>
      param(t => {
        const d = 1 + Math.sin(t) ** 2
        return { x: Math.cos(t) / d, y: (Math.sin(t) * Math.cos(t)) / d }
      })
  },
  {
    id: 'trefoil',
    name: 'گره سه‌پر',
    points: () => param(t => ({ x: Math.sin(t) + 2 * Math.sin(2 * t), y: Math.cos(t) - 2 * Math.cos(2 * t) }))
  },
  {
    id: 'square',
    name: 'مربع',
    points: () =>
      poly(
        [
          { x: -1, y: -1 },
          { x: 1, y: -1 },
          { x: 1, y: 1 },
          { x: -1, y: 1 }
        ],
        150
      )
  },
  {
    id: 'butterfly',
    name: 'پروانه',
    points: () =>
      param(t => {
        const r = Math.exp(Math.cos(t)) - 2 * Math.cos(4 * t) - Math.sin(t / 12) ** 5
        return { x: Math.sin(t) * r, y: Math.cos(t) * r }
      }, 900)
  }
]

export function shapePoints(id, M = 512) {
  const s = SHAPES.find(q => q.id === id) || SHAPES[0]
  return center(resample(s.points(), M))
}
