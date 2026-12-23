import { Field } from '../../../components/ui.jsx'
import Tex from '../../../components/Tex.jsx'

export default function AdcControls({ f, fs, bits, sqnr, set }) {
  return (
    <>
      <Field label="فرکانس سیگنال f (Hz)" value={f} min={1} max={10} step={0.5} onChange={v => set({ f: v })} />
      <Field label="نرخ نمونه‌برداری fs (Hz)" value={fs} min={8} max={60} step={1} onChange={v => set({ fs: v })} />
      <Field label="تعداد بیت" value={bits} min={1} max={8} step={1} onChange={v => set({ bits: v })} />
      <Tex>{String.raw`\Delta=\dfrac{2}{2^{b}-1},\qquad |e[n]|\le \dfrac{\Delta}{2}`}</Tex>
      <p className="pzs">
        سیگنال دیجیتال = نمونه‌برداری + دامنه‌ی محدود به {2 ** bits} سطح. SQNR اندازه‌گیری‌شده ≈ {sqnr?.toFixed(1)} dB
        (نظری ≈ {(6.02 * bits + 1.76).toFixed(1)} dB).
      </p>
    </>
  )
}
