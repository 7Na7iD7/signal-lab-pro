export function drawAxes(ctx, { grid }, { chainMax, sc, cx, cy, waveX }, W, H) {
  ctx.strokeStyle = grid
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(waveX, cy)
  ctx.lineTo(W - 10, cy)
  ctx.moveTo(cx, 10)
  ctx.lineTo(cx, H - 10)
  ctx.moveTo(cx - chainMax * sc - 10, cy)
  ctx.lineTo(cx + chainMax * sc + 10, cy)
  ctx.stroke()
  ctx.strokeStyle = grid
  for (let k = 1; k <= 3; k++) {
    ctx.beginPath()
    ctx.arc(cx, cy, (chainMax * sc * k) / 3, 0, 6.2832)
    ctx.stroke()
  }
}
// Circles and arms of the rotating phasors; returns the tip position.
export function drawChain(ctx, { hi }, { sc, cx, cy }, pts) {
  const P = p => ({ X: cx + p.y * sc, Y: cy - p.x * sc })
  ctx.lineWidth = 1
  for (let i = 1; i < pts.length; i++) {
    const a = P(pts[i - 1])
    const r = pts[i].r * sc
    if (r < 0.6) continue
    ctx.strokeStyle = `hsl(${215 - (150 * i) / pts.length} 75% 62%)`
    ctx.globalAlpha = 0.55
    ctx.beginPath()
    ctx.arc(a.X, a.Y, r, 0, 6.2832)
    ctx.stroke()
  }
  ctx.globalAlpha = 1
  ctx.strokeStyle = hi
  ctx.shadowColor = hi
  ctx.shadowBlur = 8
  ctx.lineWidth = 1.8
  ctx.beginPath()
  pts.forEach((p, i) => {
    const q = P(p)
    if (i) ctx.lineTo(q.X, q.Y)
    else ctx.moveTo(q.X, q.Y)
  })
  ctx.stroke()
  ctx.shadowBlur = 0
  return P(pts[pts.length - 1])
}
// Fading trail behind the tip and the dashed line to the waveform.
export function drawTrail(ctx, { amber }, { waveX }, tip, hist, paused) {
  if (!paused) hist.push([tip.X, tip.Y])
  if (hist.length > 70) hist.shift()
  ctx.lineWidth = 2
  ctx.lineCap = 'round'
  for (let i = 1; i < hist.length; i++) {
    ctx.strokeStyle = amber
    ctx.globalAlpha = (i / hist.length) ** 2 * 0.7
    ctx.beginPath()
    ctx.moveTo(...hist[i - 1])
    ctx.lineTo(...hist[i])
    ctx.stroke()
  }
  ctx.globalAlpha = 1
  ctx.shadowColor = amber
  ctx.shadowBlur = 14
  ctx.fillStyle = amber
  ctx.beginPath()
  ctx.arc(tip.X, tip.Y, 5, 0, 6.2832)
  ctx.fill()
  ctx.shadowBlur = 0
  ctx.strokeStyle = amber
  ctx.setLineDash([4, 4])
  ctx.beginPath()
  ctx.moveTo(tip.X, tip.Y)
  ctx.lineTo(waveX, tip.Y)
  ctx.stroke()
  ctx.setLineDash([])
}
