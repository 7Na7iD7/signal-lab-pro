export const NAMES = new Set(['hi', 'amber', 'rose', 'green', 'violet', 'txt', 't2', 't3'])

export const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim() || '#8aa'

export const col = c => (!c ? css('--hi') : c.startsWith('--') ? css(c) : NAMES.has(c) ? css('--' + c) : c)

export const fmt = v =>
  v !== 0 && (Math.abs(v) >= 1e4 || Math.abs(v) < 0.01) ? v.toExponential(1) : String(+v.toFixed(3))

export const isHex = c => /^#[0-9a-f]{6}$/i.test(c)

export function nice(a, b, n = 6) {
  const s = (b - a) / n,
    p = 10 ** Math.floor(Math.log10(s)),
    f = s / p
  const st = (f < 1.5 ? 1 : f < 3 ? 2 : f < 7 ? 5 : 10) * p,
    o = []
  for (let v = Math.ceil(a / st - 1e-9) * st; v <= b + 1e-9; v += st) o.push(+v.toFixed(10))
  return o
}
