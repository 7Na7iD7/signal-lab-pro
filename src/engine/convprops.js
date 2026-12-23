export const parseSeq = s => {
  const v = String(s)
    .split(/[\s,;]+/)
    .filter(Boolean)
    .map(Number)
  return v.length && v.every(Number.isFinite) ? v : null
}
export const convolve = (a, b) => {
  const o = Array(a.length + b.length - 1).fill(0)
  a.forEach((x, i) => b.forEach((y, j) => (o[i + j] += x * y)))
  return o
}
export const addSeq = (a, b) =>
  Array.from({ length: Math.max(a.length, b.length) }, (_, i) => (a[i] || 0) + (b[i] || 0))
export const maxDiff = (a, b) => {
  let m = 0
  for (let i = 0; i < Math.max(a.length, b.length); i++) m = Math.max(m, Math.abs((a[i] || 0) - (b[i] || 0)))
  return m
}
