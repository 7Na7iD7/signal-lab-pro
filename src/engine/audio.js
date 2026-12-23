let ctx = null
let node = null
let gain = null
let analyser = null

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext
    if (!AC) return null
    ctx = new AC()
    gain = ctx.createGain()
    gain.gain.value = 0
    analyser = ctx.createAnalyser()
    analyser.fftSize = 2048
    gain.connect(analyser)
    analyser.connect(ctx.destination)
  }
  return ctx
}

export const audioSupported = () =>
  typeof window !== 'undefined' && !!(window.AudioContext || window.webkitAudioContext)

export function playPeriodic({ real, imag, dc = 0 }, freq, volume = 0.25) {
  const c = ensure()
  if (!c) return false
  if (c.state === 'suspended') c.resume()
  stop(true)
  const wave = c.createPeriodicWave(real, imag, { disableNormalization: true })
  const osc = c.createOscillator()
  osc.setPeriodicWave(wave)
  osc.frequency.value = freq
  const mix = c.createGain()
  mix.gain.value = 1
  osc.connect(mix)
  mix.connect(gain)
  let src = null
  if (Math.abs(dc) > 1e-6) {
    src = c.createConstantSource()
    src.offset.value = dc
    src.connect(mix)
    src.start()
  }
  osc.start()
  node = { osc, mix, src }
  const now = c.currentTime
  gain.gain.cancelScheduledValues(now)
  gain.gain.setValueAtTime(gain.gain.value, now)
  gain.gain.linearRampToValueAtTime(volume, now + 0.04)
  return true
}

export function setFrequency(freq) {
  if (node && ctx) node.osc.frequency.setTargetAtTime(freq, ctx.currentTime, 0.02)
}

export function setVolume(v) {
  if (gain && ctx) gain.gain.setTargetAtTime(v, ctx.currentTime, 0.02)
}

export function stop(immediate = false) {
  if (!node || !ctx) return
  const n = node
  node = null
  const now = ctx.currentTime
  const when = immediate ? 0 : now + 0.07
  if (!immediate) {
    gain.gain.cancelScheduledValues(now)
    gain.gain.setValueAtTime(gain.gain.value, now)
    gain.gain.linearRampToValueAtTime(0, now + 0.05)
  }
  for (const s of [n.osc, n.src]) {
    if (!s) continue
    try {
      s.stop(when)
    } catch {
      continue
    }
  }
}

export function isPlaying() {
  return !!node
}

export function level() {
  if (!analyser) return 0
  const buf = new Uint8Array(analyser.fftSize)
  analyser.getByteTimeDomainData(buf)
  let m = 0
  for (const v of buf) m = Math.max(m, Math.abs(v - 128))
  return m / 128
}

export function waveform() {
  if (!analyser) return null
  const buf = new Float32Array(analyser.fftSize)
  analyser.getFloatTimeDomainData(buf)
  return buf
}
