import { useMemo } from 'react'
import { useLab } from '../../app/store.js'
import { Card } from '../../components/ui.jsx'
import { parseSeq, convolve, addSeq, maxDiff } from '../../engine/convprops.js'
import SequenceResults from './SequenceResults.jsx'
import ConvSurface from './ConvSurface.jsx'

export default function ConvProps() {
  const s = useLab(st => st.cprop),
    patch = useLab(st => st.patch),
    set = o => patch('cprop', o)
  const r = useMemo(() => {
    const x = parseSeq(s.x),
      h1 = parseSeq(s.h1),
      h2 = parseSeq(s.h2)
    if (!x || !h1 || !h2) return null
    const xh = convolve(x, h1),
      hx = convolve(h1, x),
      l = convolve(x, addSeq(h1, h2)),
      rr = addSeq(convolve(x, h1), convolve(x, h2))
    return { x, h1, xh, hx, l, rr, d1: maxDiff(xh, hx), d2: maxDiff(l, rr) }
  }, [s])
  const inp = (k, label) => (
    <label className="blf">
      <span>{label}</span>
      <input dir="ltr" value={s[k]} onChange={e => set({ [k]: e.target.value })} />
    </label>
  )
  return (
    <div className="pzgrid">
      <Card title="دنباله‌ها" sub="مقدار از n = 0 شروع می‌شود؛ با فاصله جدا کن">
        {inp('x', 'x[n]')}
        {inp('h1', 'h₁[n]')}
        {inp('h2', 'h₂[n]')}
        <p className="note">
          خاصیت‌های صفحه‌ی ۲۰ جزوه: جابه‌جایی و توزیع‌پذیری کانولوشن. مثال پیش‌فرض همان مثال صفحه‌ی ۱۲ است.
        </p>
      </Card>
      {!r ? (
        <Card title="خطا">
          <p className="pzs" style={{ color: 'var(--rose)' }}>
            فقط عدد، با فاصله یا ویرگول.
          </p>
        </Card>
      ) : (
        <SequenceResults r={r} s={s} />
      )}
      <div className="pzr" style={{ gridColumn: '1 / -1' }}>
        <ConvSurface />
      </div>
    </div>
  )
}
