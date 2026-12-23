import { useLab, TABS } from './store.js'
import { MAP } from './Home/content.js'
import { Logo } from './App/views.jsx'

export default function Footer() {
  const setTab = useLab(s => s.setTab)
  const col = ids =>
    TABS.filter(t => ids.includes(t.id)).map(t => (
      <li key={t.id}>
        <button onClick={() => setTab(t.id)}>{t.label}</button>
      </li>
    ))
  return (
    <footer className="ft-site">
      <div className="ft-grid">
        <div>
          <div className="ft-brand">
            <span className="logo">
              <Logo />
            </span>
            <b>Signal Lab Pro</b>
          </div>
          <p>آزمایشگاه تعاملی درس سیگنال و سیستم؛ مفهوم‌ها را ببین، تغییر بده و بشنو.</p>
        </div>
        <div>
          <h4>زمان و فرکانس</h4>
          <ul>{col(['signals', 'conv', 'cprop', 'fourier', 'ft'])}</ul>
        </div>
        <div>
          <h4>سیستم و کد</h4>
          <ul>{col(['systems', 'blk', 'phys', 'code'])}</ul>
        </div>
        <div>
          <h4>میانبرها</h4>
          <ul>
            <li>
              <kbd>Ctrl K</kbd> دستیار فارسی
            </li>
            <li>
              <kbd>1</kbd>–<kbd>9</kbd> رفتن بین بخش‌ها
            </li>
            <li>
              <kbd>F</kbd> حالت تمرکز
            </li>
          </ul>
        </div>
      </div>
      <div className="ft-legal">
        <span>همراه {MAP.length.toLocaleString('fa-IR')} فصل جزوه</span>
        <span>همه‌ی محاسبه‌ها داخل مرورگر انجام می‌شود</span>
      </div>
    </footer>
  )
}
