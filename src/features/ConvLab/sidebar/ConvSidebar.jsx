import { Card, Seg } from '../../../components/ui.jsx'
import ExamplesCard from './ExamplesCard.jsx'
import PlaybackCard from './PlaybackCard.jsx'

export default function ConvSidebar({ c, set, switchMode, list, S, dt, cur, lo, hi }) {
  return (
    <aside className="side">
      <Card title="حالت">
        <Seg
          value={c.mode}
          onChange={switchMode}
          options={[
            { value: 'dt', label: 'گسسته  Σ' },
            { value: 'ct', label: 'پیوسته  ∫' }
          ]}
        />
      </Card>
      <ExamplesCard c={c} set={set} list={list} S={S} dt={dt} />
      <PlaybackCard c={c} set={set} dt={dt} cur={cur} lo={lo} hi={hi} />
    </aside>
  )
}
