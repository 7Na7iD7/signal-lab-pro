import { Card, Badge } from '../../../components/ui.jsx'
import { num } from '../../../engine/format.js'

export default function PiecesCard({ S, dt, check, activePiece }) {
  return (
    <Card
      title="نواحی و فرمول بسته"
      sub={
        check !== null ? (
          <Badge ok={check < (dt ? 1e-9 : 0.02)}>
            {check < (dt ? 1e-9 : 0.02) ? `منطبق · خطا ${num(check, 2)}` : `اختلاف ${num(check, 2)}`}
          </Badge>
        ) : null
      }
    >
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
  )
}
