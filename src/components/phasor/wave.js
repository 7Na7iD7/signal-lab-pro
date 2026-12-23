import { synthesize } from '../../engine/fourier.js'

// The signal x_N(t) traced out by the tip, scrolling to the right.
export function drawWave(ctx, { amber, axis }, { sc, cx, cy, waveX, waveW }, c, n, per, phase) {
  const span = Math.min(2 * per, per * 2)
  const trace = []
  const M = 220
  for (let i = 0; i <= M; i++) trace.push(phase - (span * i) / M)
  const ys = synthesize(c, n, per, trace)
  const wave = new Path2D()
  ys.forEach((y, i) => {
    const X = waveX + (i / M) * waveW,
      Y = cy - y * sc
    if (i) wave.lineTo(X, Y)
    else wave.moveTo(X, Y)
  })
  const area = new Path2D(wave)
  area.lineTo(waveX + waveW, cy)
  area.lineTo(waveX, cy)
  area.closePath()
  ctx.globalAlpha = 0.14
  ctx.fillStyle = amber
  ctx.fill(area)
  ctx.globalAlpha = 1
  ctx.strokeStyle = amber
  ctx.lineWidth = 2.2
  ctx.shadowColor = amber
  ctx.shadowBlur = 8
  ctx.stroke(wave)
  ctx.shadowBlur = 0
  ctx.fillStyle = amber
  ctx.beginPath()
  ctx.arc(waveX, cy - ys[0] * sc, 4, 0, 6.2832)
  ctx.fill()
  ctx.fillStyle = axis
  ctx.font = '11px ui-monospace,Menlo,Consolas,monospace'
  ctx.fillText('Re = x_N(t)', waveX + 6, 16)
  ctx.fillText('Im', cx + 6, 16)
}
