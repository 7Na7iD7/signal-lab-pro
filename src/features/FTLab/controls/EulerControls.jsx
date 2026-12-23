import { Chips, Field } from '../../../components/ui.jsx'
import Deriv from '../Deriv.jsx'
import CosineTerms from './CosineTerms.jsx'

export default function EulerControls({ esrc, dc, terms, duty, eul, set }) {
  return (
    <>
      <Chips
        value={esrc}
        onChange={v => set({ esrc: v })}
        options={[
          { value: 'cos', label: 'جمع کسینوس‌ها' },
          { value: 'pulse', label: 'قطار پالس' },
          { value: 'saw', label: 'دندانه‌ای' }
        ]}
      />
      {esrc === 'pulse' && (
        <Field label="نسبت پالس τ₀/T" value={duty} min={0.05} max={0.95} step={0.05} onChange={v => set({ duty: v })} />
      )}
      {esrc !== 'cos' ? (
        <Deriv esrc={esrc} duty={duty} co={eul.co} />
      ) : (
        <CosineTerms dc={dc} terms={terms} eul={eul} set={set} />
      )}
      <p className="pzs" style={{ color: eul.err < (esrc === 'cos' ? 1e-6 : 2e-3) ? 'var(--green)' : 'var(--rose)' }}>
        بررسی با انتگرال a_k = (1/T)∫x(t)e^(−jkω₀t)dt: بیشینه‌ی اختلاف {eul.err.toExponential(1)}{' '}
        {eul.err < (esrc === 'cos' ? 1e-6 : 2e-3) ? '✓' : ''}
      </p>
    </>
  )
}
