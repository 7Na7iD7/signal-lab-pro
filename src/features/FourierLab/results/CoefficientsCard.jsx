import { Card } from '../../../components/ui.jsx'
import { filterResponse } from '../../../engine/fourier.js'
import { KMAX, cplx } from '../limits.js'

const TABLE_K = [0, 1, 2, 3, 4, 5]
export default function CoefficientsCard({ f, W, fp, coefs, out }) {
  return (
    <Card title="ضرایب مختلط">
      <table className="tbl">
        <thead>
          <tr>
            <th>k</th>
            <th>aₖ</th>
            {out && <th>H(jkω₀)</th>}
            {out && <th>bₖ = aₖH</th>}
          </tr>
        </thead>
        <tbody>
          {TABLE_K.map(k => {
            const a = coefs[k + KMAX]
            const [hr, hi] = filterResponse(f.filter, fp, k * ((2 * Math.PI) / W.T))
            const b = out && out[k + KMAX]
            return (
              <tr key={k}>
                <td>{k}</td>
                <td>{cplx(a.re, a.im)}</td>
                {out && <td>{cplx(hr, hi)}</td>}
                {out && <td>{cplx(b.re, b.im)}</td>}
              </tr>
            )
          })}
        </tbody>
      </table>
      <p className="muted small mt">برای سیگنال حقیقی a₋ₖ = aₖ* است، پس فقط k ≥ 0 نشان داده شد.</p>
    </Card>
  )
}
