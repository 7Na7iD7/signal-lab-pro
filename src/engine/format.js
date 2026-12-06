const FA = '۰۱۲۳۴۵۶۷۸۹'

export const fa = s => String(s).replace(/\d/g, d => FA[d])

export const unfa = s =>
  String(s)
    .replace(/[۰-۹]/g, d => FA.indexOf(d))
    .replace(/[٠-٩]/g, d => d.charCodeAt(0) - 1632)
    .replace(/٫/g, '.')
    .replace(/٬/g, '')

export function num(v, d = 3) {
  if (v === undefined || v === null || Number.isNaN(v)) return '—'
  if (!Number.isFinite(v)) return v > 0 ? '∞' : '−∞'
  const r = Math.abs(v) < 1e-12 ? 0 : v
  const big = Math.abs(r) >= 1e5 || (r !== 0 && Math.abs(r) < 1e-3)
  const s = big ? r.toExponential(2) : String(+r.toFixed(d))
  return s.replace('-', '−')
}

export const nfa = (v, d = 3) => fa(num(v, d)).replace('.', '٫')

export function affine(a, b) {
  const q = x => String(+x.toFixed(3))
  let head = ''
  if (Math.abs(a - 1) < 1e-9) head = 't'
  else if (Math.abs(a + 1) < 1e-9) head = '−t'
  else if (Math.abs(a) > 1e-9) head = q(a).replace('-', '−') + 't'
  if (Math.abs(b) < 1e-9) return head || '0'
  const tail = (b < 0 ? ' − ' : ' + ') + q(Math.abs(b))
  return head ? head + tail : (b < 0 ? '−' : '') + q(Math.abs(b))
}

export const clamp = (v, a, b) => Math.min(b, Math.max(a, v))
export const lerp = (a, b, t) => a + (b - a) * t
export const linspace = (a, b, n) => Array.from({ length: n }, (_, i) => a + ((b - a) * i) / (n - 1))
export const range = (a, b) => Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i)
