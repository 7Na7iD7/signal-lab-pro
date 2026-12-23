import { Card, Seg, Toggle, Section, Chips } from '../../components/ui.jsx'

export default function SystemSidebar({ sys, set, changeDomain, catalog, built, dt, v }) {
  return (
    <aside className="side">
      <Card title="دامنه">
        <Seg
          value={sys.domain}
          onChange={changeDomain}
          options={[
            { value: 'ct', label: 'پیوسته' },
            { value: 'dt', label: 'گسسته' }
          ]}
        />
      </Card>
      <Card title="سیستم‌های جزوه">
        <div className="chips">
          {catalog.map(s => (
            <button
              key={s.id}
              className={`chip mono ${!sys.useCustom && sys.id === s.id ? 'on' : ''}`}
              onClick={() => set({ id: s.id, useCustom: false })}
            >
              {s.name}
            </button>
          ))}
        </div>
      </Card>
      <Card title="رابطه‌ی دلخواه">
        <input
          className={`inp ${sys.useCustom && built.error ? 'bad' : ''}`}
          value={sys.custom}
          placeholder={dt ? 'x(n) + 0.5*x(n-1)' : '2*x(t-1) + sin(t)'}
          onChange={e => set({ custom: e.target.value, useCustom: true })}
          spellCheck={false}
          aria-label="رابطه‌ی سیستم"
        />
        {sys.useCustom && built.error && <p className="err">{built.error}</p>}
        <p className="muted small mt">
          ورودی را با x({v}) بنویس؛ {dt ? 'sx(n) جمع‌کننده است' : 'dx(t) مشتق و ix(t) انتگرال است'}. مثال: x({v}−1), x(
          {v})^2, {v}*x({v}).
        </p>
      </Card>
      <Card title="اتصال دو سیستم">
        <Toggle checked={sys.connect} onChange={connect => set({ connect })}>
          ترکیب با سیستم دوم
        </Toggle>
        {sys.connect && (
          <>
            <Seg
              value={sys.kind}
              onChange={kind => set({ kind })}
              options={[
                { value: 'series', label: 'سری (آبشاری)' },
                { value: 'parallel', label: 'موازی' }
              ]}
            />
            <div className="mt">
              <Section>سیستم دوم</Section>
              <Chips
                value={sys.other}
                onChange={other => set({ other })}
                mono
                options={catalog.map(s => ({ value: s.id, label: s.name }))}
              />
            </div>
          </>
        )}
      </Card>
    </aside>
  )
}
