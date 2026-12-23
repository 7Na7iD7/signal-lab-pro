import { useMemo } from 'react'
import { useLab } from '../../app/store.js'
import { Card, Seg } from '../../components/ui.jsx'
import AdvPlot from '../../components/AdvPlot.jsx'
import Chart3D from '../../scene3d/Chart3D/Chart3D.jsx'
import { MODES } from './modes/index.js'
import { check } from './modes/euler.js'
import TransformControls from './controls/TransformControls.jsx'
import LtiControls from './controls/LtiControls.jsx'
import EulerControls from './controls/EulerControls.jsx'
import SamplingControls from './controls/SamplingControls.jsx'
import AdcControls from './controls/AdcControls.jsx'

const MODE_OPTIONS = [
  { value: 'ft', label: 'تبدیل فوریه' },
  { value: 'lti', label: 'خروجی LTI' },
  { value: 'samp', label: 'نمونه‌برداری' },
  { value: 'adc', label: 'A/D و D/A' },
  { value: 'euler', label: 'ضرایب (اویلر)' }
]

const DEFAULTS = { bits: 4, tau: 0.5, dc: '1', terms: '0.5 1; 1 2; 0.6667 3', esrc: 'cos', duty: 0.25 }

export default function FTLab() {
  const ft = useLab(s => s.ft)
  const patch = useLab(s => s.patch)
  const set = o => patch('ft', o)
  const p = { ...DEFAULTS, ...ft }
  const { mode, sig, W, f, fs, bits, tau, dc, terms, esrc, duty } = p
  const deps = [mode, sig, W, f, fs, bits, tau, dc, terms, esrc, duty]

  const cfg = useMemo(() => MODES[mode].plots(p), deps)
  const d3 = useMemo(() => MODES[mode].surface(p), deps)
  const eul = useMemo(() => (mode === 'euler' ? check(p) : null), [mode, dc, terms, esrc, duty])

  return (
    <div className="pzgrid">
      <Card title="تنظیمات">
        <Seg value={mode} onChange={v => set({ mode: v })} options={MODE_OPTIONS} />
        {mode === 'ft' && <TransformControls sig={sig} W={W} set={set} />}
        {mode === 'lti' && <LtiControls sig={sig} W={W} tau={tau} set={set} />}
        {mode === 'euler' && eul && <EulerControls esrc={esrc} dc={dc} terms={terms} duty={duty} eul={eul} set={set} />}
        {mode === 'samp' && <SamplingControls f={f} fs={fs} set={set} />}
        {mode === 'adc' && <AdcControls f={f} fs={fs} bits={bits} sqnr={cfg.sqnr} set={set} />}
      </Card>
      <div className="pzr">
        <Card title={mode === 'lti' ? 'حوزه‌ی زمان: کانولوشن' : 'حوزه‌ی زمان'}>
          <AdvPlot {...cfg.top} resetKey={cfg.key} />
        </Card>
        <Card title={mode === 'adc' ? 'خطا' : 'حوزه‌ی فرکانس'}>
          <AdvPlot {...cfg.bot} resetKey={cfg.key} />
        </Card>
        {d3 && (
          <Card title="سطح سه‌بعدی" sub={d3.sub}>
            <Chart3D items={d3.items} labels={d3.labels} height={420} />
          </Card>
        )}
      </div>
    </div>
  )
}
