import { Card } from '../../../components/ui.jsx'
import CustomFields from './CustomFields.jsx'
import StandardFields from './StandardFields.jsx'

export default function TransformCard({ sig, set, dt, base, signal, params }) {
  return (
    <Card title="تبدیل‌ها" sub="A · x( σ ( t − t₀ ) )">
      {base.custom ? (
        <CustomFields sig={sig} set={set} dt={dt} signal={signal} />
      ) : (
        <StandardFields sig={sig} set={set} dt={dt} base={base} params={params} />
      )}
    </Card>
  )
}
