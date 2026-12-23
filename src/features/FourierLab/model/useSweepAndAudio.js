import { useEffect } from 'react'
import { useLab } from '../../../app/store.js'
import { periodicWaveData } from '../../../engine/fourier.js'
import * as audio from '../../../engine/audio.js'
import { KMAX } from '../limits.js'

// Auto-increasing N and audio playback of the current series.
export function useSweepAndAudio(f, coefs, out) {
  useEffect(() => {
    if (!f.sweep) return
    const id = setInterval(() => {
      const n = useLab.getState().four.N
      useLab.getState().patch('four', { N: n >= 40 ? 0 : n + 1 })
    }, 260)
    return () => clearInterval(id)
  }, [f.sweep])

  useEffect(() => {
    if (f.audio === 'off') {
      audio.stop()
      return
    }
    const src = f.audio === 'output' && out ? out : coefs
    const data = periodicWaveData(src, f.N)
    const dcIdx = KMAX
    audio.playPeriodic({ real: data.real, imag: data.imag, dc: src[dcIdx].re }, f.f0, 0.22)
  }, [f.audio, f.N, coefs, out, f.f0])

  useEffect(() => () => audio.stop(), [])
}
