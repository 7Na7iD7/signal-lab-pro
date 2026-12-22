import { Card } from '../../components/ui.jsx'
import { fa } from '../../engine/format.js'
import { nfa } from '../../engine/format.js'
import Plot from '../../components/AdvPlot.jsx'
import { num } from '../../engine/format.js'
import { Badge } from '../../components/ui.jsx'
import { Metric } from '../../components/ui.jsx'
import ConvScene3D from '../../scene3d/ConvScene3D.jsx'

export default function ConvLabView1({ S, dt, c, plotA, lo, hi, yNow, plotB, plotC, terms, frame, check, activePiece, data3d, cursorIndex }) {
  return (
    <div className="stack">
        {S.error ? (
          <Card>
            <p className="err">{S.error}</p>
          </Card>
        ) : (
          <>
            <Card title={dt ? 'وارونه‌سازی و لغزاندن' : 'وارونه‌سازی و لغزاندن'} sub={dt ? `y[${fa(Math.round(c.n))}] = Σ x[k]·h[${fa(Math.round(c.n))}−k]` : `t = ${nfa(c.t, 2)}`}>
              <Plot series={plotA} xRange={[lo - (dt ? 1.5 : 1), hi + (dt ? 1.5 : 1)]} height={230} xLabel={dt ? 'k' : 'τ'} vlines={dt ? [] : [{ x: c.t, color: 'amber' }]} />
            </Card>
            <div className="grid2">
              <Card title="حاصل‌ضرب" sub={dt ? `مجموع = ${nfa(yNow, 3)}` : `مساحت = ${nfa(yNow, 3)}`}>
                <Plot series={plotB} xRange={[lo - (dt ? 1.5 : 1), hi + (dt ? 1.5 : 1)]} height={220} xLabel={dt ? 'k' : 'τ'} />
              </Card>
              <Card title="خروجی" sub={dt ? `y[${fa(Math.round(c.n))}] = ${nfa(yNow, 3)}` : `y(${nfa(c.t, 2)}) = ${nfa(yNow, 3)}`}>
                <Plot series={plotC} xRange={[lo - (dt ? 1.5 : 0), hi + (dt ? 1.5 : 0)]} height={220} xLabel={dt ? 'n' : 't'} vlines={dt ? [{ x: Math.round(c.n), color: 'amber' }] : [{ x: c.t, color: 'amber' }]} />
              </Card>
            </div>

            <div className="grid2">
              {terms && (
                <Card title="جمله‌های مجموع">
                  {terms.length ? (
                    <table className="tbl">
                      <thead>
                        <tr>
                          <th>k</th>
                          <th>x[k]</th>
                          <th>h[n−k]</th>
                          <th>حاصل‌ضرب</th>
                        </tr>
                      </thead>
                      <tbody>
                        {terms.slice(0, 9).map(t => (
                          <tr key={t.k}>
                            <td>{t.k}</td>
                            <td>{num(t.a, 3)}</td>
                            <td>{num(t.b, 3)}</td>
                            <td>{num(t.p, 3)}</td>
                          </tr>
                        ))}
                        <tr>
                          <td colSpan={3}>Σ</td>
                          <td>
                            <b>{num(frame.sum, 4)}</b>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  ) : (
                    <p className="muted">دو سیگنال هم‌پوشانی ندارند؛ y[n] = 0.</p>
                  )}
                </Card>
              )}
              {S.closed && (
                <Card title="نواحی و فرمول بسته" sub={check !== null ? <Badge ok={check < (dt ? 1e-9 : 0.02)}>{check < (dt ? 1e-9 : 0.02) ? `منطبق · خطا ${num(check, 2)}` : `اختلاف ${num(check, 2)}`}</Badge> : null}>
                  <div className="pieces">
                    {S.closed.pieces.map((p, i) => (
                      <div key={i} className={`piece ${activePiece === i ? 'on' : ''}`}>
                        <b>{p.range}</b>
                        <span>y = {p.value}</span>
                      </div>
                    ))}
                  </div>
                  <p className="muted small mt lt">{S.closed.text}</p>
                </Card>
              )}
              {!terms && !S.closed && (
                <Card title="روند محاسبه">
                  <div className="metrics">
                    <Metric label="مساحت فعلی ∫x(τ)h(t−τ)dτ" mono>
                      {nfa(yNow, 4)}
                    </Metric>
                  </div>
                </Card>
              )}
            </div>

            {data3d && (
              <Card title={dt ? 'ماتریس سه‌بعدی x[k]·h[n−k]' : 'رویه‌ی سه‌بعدی x(τ)·h(t−τ)'} tight>
                <ConvScene3D data={data3d} cursor={{ index: cursorIndex }} height={430} />
              </Card>
            )}
          </>
        )}
      </div>
  )
}
