import Tex from '../../components/Tex.jsx'
import { polyTex } from '../../engine/blocks.js'
import { q } from './svg.jsx'

const root = p => (p[1] ? `${q(p[0])}${p[1] < 0 ? '−' : '+'}${q(Math.abs(p[1]))}j` : q(p[0]))
export default function Summary({ r, topo, sign }) {
  if (r.err)
    return (
      <p className="pzs" style={{ color: 'var(--rose)' }}>
        {r.err}
      </p>
    )
  return (
    <>
      <Tex>{String.raw`T(s)=\dfrac{${polyTex(r.T.n)}}{${polyTex(r.T.d)}}`}</Tex>
      {topo === 'fb' && <Tex>{String.raw`T=\dfrac{G}{1${sign < 0 ? '+' : '-'}GH}`}</Tex>}
      <p className="pzs" style={{ color: r.stable ? 'var(--green)' : 'var(--rose)' }}>
        {r.stable ? 'پایدار: همه‌ی قطب‌ها در نیمه‌ی چپ' : 'ناپایدار یا مرزی: قطب در نیمه‌ی راست/روی محور jω'}
      </p>
      <p className="note">
        قطب‌ها: {r.poles.map(root).join(' ، ') || '—'}
        {r.zeros.length ? ` · صفرها: ${r.zeros.map(root).join(' ، ')}` : ''}
        {r.dc != null ? ` · بهره‌ی DC = ${q(r.dc)}` : ''}
      </p>
    </>
  )
}
