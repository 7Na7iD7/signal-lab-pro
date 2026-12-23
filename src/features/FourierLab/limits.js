import { num } from '../../engine/format.js'

export const KMAX = 64

export const cplx = (re, im) => {
  const r = Math.abs(re) < 1e-9 ? 0 : re
  const i = Math.abs(im) < 1e-9 ? 0 : im
  if (!i) return num(r, 3)
  if (!r) return `${num(i, 3)}j`
  return `${num(r, 3)}${i < 0 ? '−' : '+'}${num(Math.abs(i), 3)}j`
}
