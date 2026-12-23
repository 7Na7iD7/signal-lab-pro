import { Card, Seg, Section, Chips } from '../../../components/ui.jsx'
import { defaultParams } from '../../../engine/signals.js'

export default function BaseCard({ sig, changeDomain, set, list, dt }) {
  return (
    <Card title="نوع و دامنه">
      <Seg
        value={sig.domain}
        onChange={changeDomain}
        options={[
          { value: 'ct', label: 'پیوسته x(t)' },
          { value: 'dt', label: 'گسسته x[n]' }
        ]}
      />
      <div className="mt">
        <Section>سیگنال پایه</Section>
        <Chips
          value={sig.base}
          onChange={b => set({ base: b, params: defaultParams(b) })}
          options={list.filter(b => !(dt && b.complex)).map(b => ({ value: b.id, label: b.name }))}
        />
      </div>
    </Card>
  )
}
