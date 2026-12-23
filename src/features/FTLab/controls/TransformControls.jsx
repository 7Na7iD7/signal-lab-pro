import Tex from '../../../components/Tex.jsx'
import SignalPicker from './SignalPicker.jsx'

export default function TransformControls({ sig, W, set }) {
  return (
    <>
      <SignalPicker sig={sig} W={W} set={set} />
      <Tex>{String.raw`X(j\omega)=\int_{-\infty}^{\infty}x(t)\,e^{-j\omega t}\,dt`}</Tex>
      <p className="pzs">هرچه سیگنال در زمان فشرده‌تر، طیف پهن‌تر (رابطه‌ی عکس).</p>
    </>
  )
}
