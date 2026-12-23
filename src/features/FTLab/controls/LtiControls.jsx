import { Field } from '../../../components/ui.jsx'
import Tex from '../../../components/Tex.jsx'
import SignalPicker from './SignalPicker.jsx'

export default function LtiControls({ sig, W, tau, set }) {
  return (
    <>
      <SignalPicker sig={sig} W={W} set={set} />
      <Field label="ثابت زمانی τ = RC" value={tau} min={0.1} max={2} step={0.05} onChange={v => set({ tau: v })} />
      <Tex>{String.raw`Y(j\omega)=X(j\omega)\,H(j\omega),\quad H(j\omega)=\dfrac{1}{1+j\omega\tau}`}</Tex>
      <p className="pzs">
        کانولوشن در زمان = ضرب در فرکانس. فیلتر RC بخش‌های پرفرکانس را می‌کاهد و پالس را پخش می‌کند.
      </p>
    </>
  )
}
