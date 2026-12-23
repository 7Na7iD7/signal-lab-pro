import { Card } from '../../../components/ui.jsx'
import { SIGNAL_PRESETS, CUSTOM_PRESETS, defaultParams } from '../../../engine/signals.js'

export default function PresetCard({ set }) {
  return (
    <Card title="نمونه‌های جزوه">
      <div className="chips">
        {SIGNAL_PRESETS.map(p => (
          <button
            key={p.name}
            className="chip mono"
            onClick={() =>
              set({
                domain: 'ct',
                base: p.base,
                A: p.A,
                t0: p.t0,
                flip: p.flip,
                scale: p.scale,
                params: { ...defaultParams(p.base), ...(p.params || {}) }
              })
            }
          >
            {p.name}
          </button>
        ))}
        <button
          className="chip"
          onClick={() => set({ domain: 'ct', base: 'custom', src: CUSTOM_PRESETS[0].src, A: 1 })}
        >
          ضربه‌ها
        </button>
        <button
          className="chip"
          onClick={() => set({ domain: 'ct', base: 'custom', src: CUSTOM_PRESETS[2].src, A: 1 })}
        >
          ترکیب پله‌ها
        </button>
      </div>
    </Card>
  )
}
