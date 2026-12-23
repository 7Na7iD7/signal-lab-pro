const lin = (a, b, n) => Array.from({ length: n }, (_, i) => a + ((b - a) * i) / (n - 1))
const f4 = v => String(+v.toFixed(4))
const cum = (xs, ts) => {
  const o = [0]
  for (let i = 1; i < xs.length; i++) o.push(o[i - 1] + ((ts[i] - ts[i - 1]) * (xs[i] + xs[i - 1])) / 2)
  return o
}
const der = (xs, ts) => xs.map((_, i) => (i ? (xs[i] - xs[i - 1]) / (ts[i] - ts[i - 1]) : 0))
const clip = v => Math.max(-6, Math.min(6, v))

export const INPUTS = [
  { id: 'sine', label: 'سینوسی', f: t => Math.sin(2 * Math.PI * t) },
  { id: 'step', label: 'پله', f: t => (t >= 0 ? 1 : 0) },
  { id: 'pulse', label: 'پالس', f: t => (t >= 0 && t < 1 ? 1 : 0) },
  {
    id: 'tri',
    label: 'مثلثی',
    f: t => {
      const u = ((t % 2) + 2) % 2
      return u < 1 ? u : 2 - u
    }
  },
  { id: 'ramp', label: 'شیب', f: t => (t >= 0 ? t : 0) }
]

export const MODELS = {
  integ: {
    name: 'انتگرال‌گیر RC',
    tex: String.raw`y(t)=-\dfrac{1}{RC}\int x(t)\,dt`,
    unit: 'τ = R·C (s)',
    key: p => p.R * p.C,
    range: [0.25, 3],
    run: (xs, ts, a) => cum(xs, ts).map(v => -v / a),
    expr: a => `(${f4(-1 / a)})*ix(t)`
  },
  diff: {
    name: 'مشتق‌گیر RC',
    tex: String.raw`y(t)=-RC\,\dfrac{dx}{dt}`,
    unit: 'τ = R·C (s)',
    key: p => p.R * p.C,
    range: [0.25, 3],
    run: (xs, ts, a) => der(xs, ts).map(v => clip(-a * v)),
    expr: a => `(${f4(-a)})*dx(t)`
  },
  res: {
    name: 'مقاومت  I = V/R',
    tex: String.raw`I(t)=\dfrac{1}{R}\,V(t)`,
    unit: 'R (kΩ)',
    key: p => p.R,
    range: [0.5, 10],
    run: (xs, ts, a) => xs.map(v => v / a),
    expr: a => `(${f4(1 / a)})*x(t)`
  },
  spring: {
    name: 'فنر  x = F/k',
    tex: String.raw`x(t)=\dfrac{1}{k}\,F(t)`,
    unit: 'k (N/m)',
    key: p => p.k,
    range: [1, 20],
    run: (xs, ts, a) => xs.map(v => v / a),
    expr: a => `(${f4(1 / a)})*x(t)`
  }
}

export function sweepResponse(model, inputId, p) {
  const M = MODELS[model],
    f = INPUTS.find(i => i.id === inputId).f
  const ts = lin(-0.5, 4, 100),
    xs = ts.map(f),
    a0 = M.key(p),
    vals = lin(M.range[0], M.range[1], 24)
  return { ts, xs, vals, a0, z: vals.map(a => M.run(xs, ts, a)), cur: M.run(xs, ts, a0) }
}
