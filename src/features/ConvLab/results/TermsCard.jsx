import { Card } from '../../../components/ui.jsx'
import { num } from '../../../engine/format.js'

export default function TermsCard({ terms, frame }) {
  return (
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
  )
}
