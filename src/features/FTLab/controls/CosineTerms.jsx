import { Field } from '../../../components/ui.jsx'
import Tex from '../../../components/Tex.jsx'
import { fmtC } from '../../../engine/eulerseries.js'

export default function CosineTerms({ dc, terms, eul, set }) {
  return (
    <>
      <Field
        label="مقدار ثابت a₀"
        value={+dc || 0}
        min={-3}
        max={3}
        step={0.1}
        onChange={v => set({ dc: String(v) })}
      />
      <label className="blf">
        <span>A k φ°</span>
        <input dir="ltr" value={terms} onChange={e => set({ terms: e.target.value })} />
      </label>
      <p className="note">
        هر جمله: دامنه، شماره‌ی هارمونیک و فاز به درجه؛ جمله‌ها با ; جدا می‌شوند. برای سینوس فاز −۹۰ بگذار: sin θ =
        cos(θ − 90°).
      </p>
      <Tex>{String.raw`\cos\theta=\dfrac{e^{j\theta}+e^{-j\theta}}{2}\;\Rightarrow\; A\cos(k\omega_0t+\varphi)=\dfrac{A}{2}e^{j\varphi}e^{jk\omega_0t}+\dfrac{A}{2}e^{-j\varphi}e^{-jk\omega_0t}`}</Tex>
      {eul.T.filter(q => q.k).map((q, i) => {
        const a = (q.A / 2) * Math.cos(q.phi),
          b = (q.A / 2) * Math.sin(q.phi)
        return (
          <Tex
            key={i}
            block={false}
          >{`${q.A}\\cos(${q.k}\\omega_0 t${q.deg ? (q.deg > 0 ? '+' : '') + q.deg + '^{\\circ}' : ''})\\Rightarrow a_{${q.k}}=\\tfrac{${q.A}}{2}e^{j${q.deg}^{\\circ}}=${fmtC(a, b)},\\; a_{-${q.k}}=${fmtC(a, -b)}`}</Tex>
        )
      })}
      <Tex>{`a_0=${fmtC(eul.co.get(0).re, 0)}`}</Tex>
    </>
  )
}
