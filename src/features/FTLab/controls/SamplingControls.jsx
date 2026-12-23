import { Field } from '../../../components/ui.jsx'
import Tex from '../../../components/Tex.jsx'
import { aliasFreq } from '../../../engine/ft.js'

export default function SamplingControls({ f, fs, set }) {
  const fa = aliasFreq(f, fs)
  return (
    <>
      <Field label="فرکانس سیگنال f (Hz)" value={f} min={1} max={15} step={0.5} onChange={v => set({ f: v })} />
      <Field label="نرخ نمونه‌برداری fs (Hz)" value={fs} min={3} max={30} step={1} onChange={v => set({ fs: v })} />
      <Tex>{String.raw`f_{alias}=\left|f-f_s\,\mathrm{round}(f/f_s)\right|,\quad f_s>2f`}</Tex>
      <p className="pzs" style={{ color: fs > 2 * f ? 'var(--green)' : 'var(--rose)' }}>
        {fs > 2 * f
          ? `نایکوئیست رعایت شده (fs > ${2 * f} Hz): بازسازی ممکن است.`
          : `aliasing! سیگنال ${f} هرتز مثل ${fa} هرتز دیده می‌شود.`}
      </p>
    </>
  )
}
