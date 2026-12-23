import { useMemo } from 'react'
import { useLab } from '../../app/store.js'
import { waveById, filterById } from '../../engine/fourier.js'
import { useSeriesModel } from './model/useSeriesModel.js'
import { useSpectrum } from './model/useSpectrum.js'
import { useCurves } from './model/useCurves.js'
import { useSweepAndAudio } from './model/useSweepAndAudio.js'
import WaveCard from './controls/WaveCard.jsx'
import HarmonicsCard from './controls/HarmonicsCard.jsx'
import FilterCard from './controls/FilterCard.jsx'
import AudioCard from './controls/AudioCard.jsx'
import FourierResults from './results/FourierResults.jsx'

export default function FourierLab() {
  const f = useLab(s => s.four)
  const patch = useLab(s => s.patch)
  const set = o => patch('four', o)
  const w = waveById(f.wave)
  const filt = filterById(f.filter)
  const fp = useMemo(
    () => ({ ...Object.fromEntries(filt.params.map(p => [p.k, p.def])), ...f.fparams }),
    [filt, f.fparams]
  )

  const model = useSeriesModel(f, fp)
  const { W, coefs, out } = model
  const spectrum = useSpectrum({ f, fp, W, coefs, out })
  const curves = useCurves({ f, ...model })
  useSweepAndAudio(f, coefs, out)

  return (
    <div className="lab">
      <aside className="side">
        <WaveCard f={f} set={set} w={w} W={W} />
        <HarmonicsCard f={f} set={set} />
        <FilterCard f={f} set={set} filt={filt} fp={fp} />
        <AudioCard f={f} set={set} out={out} />
      </aside>
      <FourierResults f={f} fp={fp} {...model} {...spectrum} {...curves} />
    </div>
  )
}
