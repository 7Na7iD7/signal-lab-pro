import { Card } from '../../components/ui.jsx'
import Figure from './Figure.jsx'

export default function OutputPane({ busy, phase, status, result, fail, lines }) {
  return (
    <div className="stack">
      {busy && phase === 'loading' && (
        <Card>
          <p className="muted" style={{ margin: 0 }}>
            {status} بار اول حدود ۳۰ مگابایت دانلود می‌شود و بعد در مرورگر ذخیره می‌ماند.
          </p>
          <div className="bar">
            <i />
          </div>
        </Card>
      )}
      {fail && (
        <Card>
          <p className="err" style={{ margin: 0 }}>
            {fail}
          </p>
        </Card>
      )}
      {(lines.length > 0 || (result && result.error)) && (
        <Card title="خروجی" sub={result ? `${result.ms} ms` : ''}>
          <pre className="console">
            {lines.map((l, i) => (
              <span key={i} className={l.stream === 'err' ? 'ce' : ''}>
                {l.text + '\n'}
              </span>
            ))}
            {result && result.error && <span className="ce">{result.error}</span>}
          </pre>
        </Card>
      )}
      {result && result.figs.map((f, i) => <Figure key={i} fig={f} index={i} />)}
      {result &&
        result.images.map((b, i) => (
          <Card key={i} title={`matplotlib · ${i + 1}`} sub="تصویر">
            <img className="mpl" alt={`figure ${i + 1}`} src={`data:image/png;base64,${b}`} />
          </Card>
        ))}
      {!result && !busy && !fail && lines.length === 0 && (
        <Card>
          <p className="muted" style={{ margin: 0 }}>
            کد را بنویس یا از «مثال‌ها» یکی را انتخاب کن و «اجرا» را بزن. نمودارهای lab تعاملی‌اند؛ سه‌بعدی‌ها را با
            ماوس بچرخان.
          </p>
        </Card>
      )}
      {result && !result.error && result.figs.length === 0 && result.images.length === 0 && (
        <Card>
          <p className="muted" style={{ margin: 0 }}>
            نموداری ساخته نشد. با plot، surf یا matplotlib رسم کن.
          </p>
        </Card>
      )}
    </div>
  )
}
