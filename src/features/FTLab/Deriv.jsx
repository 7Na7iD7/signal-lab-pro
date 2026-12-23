import Tex from '../../components/Tex.jsx'
import { fmtC } from '../../engine/eulerseries.js'

export default function Deriv({ esrc, duty, co }) {
  const d = +duty.toFixed(3),
    rows = [1, 2, 3, 4].map(k => <Tex key={k} block={false}>{`a_{${k}}=${fmtC(co.get(k).re, co.get(k).im)}`}</Tex>)
  if (esrc === 'pulse')
    return (
      <>
        <p className="note">قطار پالس: x(t)=1 برای 0 ≤ t &lt; τ₀، سپس صفر؛ T=1 و ω₀=2π.</p>
        <Tex>{String.raw`a_k=\dfrac{1}{T}\int_{T}x(t)\,e^{-jk\omega_0t}dt=\int_{0}^{${d}}e^{-jk2\pi t}\,dt`}</Tex>
        <Tex>{String.raw`k=0:\quad a_0=\int_{0}^{${d}}dt=${d}\;\;(\text{مساحت}/T)`}</Tex>
        <Tex>{String.raw`k\neq0:\quad a_k=\left[\dfrac{e^{-jk2\pi t}}{-jk2\pi}\right]_{0}^{${d}}=\dfrac{1-e^{-jk2\pi\cdot ${d}}}{jk2\pi}`}</Tex>
        <Tex>{String.raw`=e^{-jk\pi ${d}}\;\dfrac{\sin(k\pi ${d})}{k\pi}`}</Tex>
        {rows}
      </>
    )
  return (
    <>
      <p className="note">دندانه‌ای: x(t)=t برای 0 ≤ t &lt; 1 ؛ T=1.</p>
      <Tex>{String.raw`a_0=\int_{0}^{1}t\,dt=\dfrac12`}</Tex>
      <Tex>{String.raw`a_k=\int_{0}^{1}t\,e^{-jk2\pi t}dt\;,\quad u=t,\; dv=e^{-jk2\pi t}dt`}</Tex>
      <Tex>{String.raw`a_k=\left[\dfrac{t\,e^{-jk2\pi t}}{-jk2\pi}\right]_{0}^{1}+\dfrac{1}{jk2\pi}\int_{0}^{1}e^{-jk2\pi t}dt=\dfrac{1}{-jk2\pi}+0`}</Tex>
      <Tex>{String.raw`a_k=\dfrac{j}{2\pi k}\quad(k\neq0)`}</Tex>
      {rows}
    </>
  )
}
