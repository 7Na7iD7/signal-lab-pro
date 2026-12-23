import Toolbar3D from '../Toolbar3D.jsx'
import { num } from '../../engine/format.js'
import { fmt, CMAP_OPTIONS } from './tokens.js'
import { Seg, Toggle } from '../../components/ui.jsx'

export default function ChartView({
  height,
  host,
  failed,
  stage,
  probe,
  labels,
  hasSurf,
  zr,
  bar,
  names,
  hasLine,
  cmap,
  setCmap,
  wire,
  setWire,
  contours,
  setContours,
  slice,
  live,
  setSlice,
  togglePlay,
  playing,
  prog,
  scrub
}) {
  return (
    <div className="chart3d">
      <div className="scene" style={{ height }}>
        <div ref={host} style={{ position: 'absolute', inset: 0 }} />
        {failed && <div className="nogl">مرورگر شما WebGL را پشتیبانی نمی‌کند؛ نمایش سه‌بعدی در دسترس نیست.</div>}
        {!failed && <Toolbar3D stage={stage} />}
        {!failed && (
          <span className="hint">بکش: چرخش · چرخ ماوس: زوم · کلیک راست: جابه‌جایی · ماوس روی سطح: مقدار نقطه</span>
        )}
        {probe && (
          <div className="probe lt">
            <span>
              {labels.x || 'x'} = {num(probe.x, 3)}
            </span>
            <span>
              {labels.y || 'y'} = {num(probe.y, 3)}
            </span>
            <b>
              {labels.z || 'z'} = {num(probe.z, 3)}
            </b>
          </div>
        )}
        {hasSurf && !failed && (
          <div className="cbar">
            <small className="lt">{fmt(zr[1])}</small>
            <i style={{ background: bar }} />
            <small className="lt">{fmt(zr[0])}</small>
          </div>
        )}
        {names.length > 0 && (
          <div className="legend">
            {names.map((n, i) => (
              <span key={i}>
                <i style={{ background: `var(--${n.color}, ${n.color})` }} />
                {n.label}
              </span>
            ))}
          </div>
        )}
      </div>
      {!failed && (hasSurf || hasLine) && (
        <div className="s3ctl">
          {hasSurf && (
            <>
              <Seg value={cmap} options={CMAP_OPTIONS} onChange={setCmap} />
              <Toggle checked={wire} onChange={setWire}>
                مش
              </Toggle>
              <Toggle checked={contours} onChange={setContours}>
                خطوط تراز
              </Toggle>
              <label className="mini">
                <span>
                  برش {slice > 0 && live.current.sliceY !== undefined ? `· y=${num(live.current.sliceY, 2)}` : ''}
                </span>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.01"
                  value={slice}
                  onChange={e => setSlice(parseFloat(e.target.value))}
                />
              </label>
            </>
          )}
          {hasLine && (
            <>
              <button className="btn sm" onClick={togglePlay}>
                {playing ? 'توقف' : 'رسم انیمیشنی'}
              </button>
              <label className="mini">
                <span>پیشروی</span>
                <input
                  type="range"
                  min="0.02"
                  max="1"
                  step="0.005"
                  value={prog}
                  onChange={e => scrub(parseFloat(e.target.value))}
                />
              </label>
            </>
          )}
        </div>
      )}
    </div>
  )
}
