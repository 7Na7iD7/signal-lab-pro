import { Card, Field, Toggle } from '../../../components/ui.jsx'

export default function ToolsCard({ sig, set, dt }) {
  return (
    <Card title="ابزارها">
      <Toggle checked={sig.evenOdd} onChange={evenOdd => set({ evenOdd })}>
        تجزیه به بخش زوج و فرد
      </Toggle>
      {!dt && (
        <>
          <Toggle checked={sig.sampling} onChange={sampling => set({ sampling })}>
            نمونه‌برداری (A/D) و بازسازی (D/A)
          </Toggle>
          {sig.sampling && (
            <Field
              label="دوره‌ی نمونه‌برداری Tₛ"
              value={sig.Ts}
              min={0.05}
              max={1.5}
              step={0.05}
              onChange={Ts => set({ Ts })}
            />
          )}
        </>
      )}
    </Card>
  )
}
