import { Card } from '../../components/ui.jsx'
import { Diagram } from './diagram.jsx'
import VerdictCard from './VerdictCard.jsx'
import PropertyCards from './PropertyCards.jsx'

export default function SystemResults({ sys, set, built, dt, res, sum }) {
  return (
    <div className="stack">
      <Card title="نمودار بلوکی">
        {built.error ? (
          <p className="muted">—</p>
        ) : (
          <Diagram kind={sys.kind} a={built.a.name} b={built.b && built.b.name} dt={dt} />
        )}
      </Card>

      {res && sum && (
        <>
          <VerdictCard sum={sum} />
          <PropertyCards sys={sys} set={set} res={res} dt={dt} />
        </>
      )}
      {!res && !built.error && <Card>تحلیل انجام نشد.</Card>}
    </div>
  )
}
