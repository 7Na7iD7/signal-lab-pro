import { Card, Metric } from '../../../components/ui.jsx'
import { nfa } from '../../../engine/format.js'
import ConvScene3D from '../../../scene3d/ConvScene3D/ConvScene3D.jsx'
import ConvPlots from './ConvPlots.jsx'
import TermsCard from './TermsCard.jsx'
import PiecesCard from './PiecesCard.jsx'

export default function ConvResults(props) {
  const { S, dt, terms, frame, check, activePiece, yNow, data3d, cursorIndex } = props
  if (S.error)
    return (
      <div className="stack">
        <Card>
          <p className="err">{S.error}</p>
        </Card>
      </div>
    )
  return (
    <div className="stack">
      <ConvPlots {...props} />
      <div className="grid2">
        {terms && <TermsCard terms={terms} frame={frame} />}
        {S.closed && <PiecesCard S={S} dt={dt} check={check} activePiece={activePiece} />}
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
    </div>
  )
}
