import { useLab, TABS } from './store.js'

export default function Footer() {
  const setTab = useLab(s => s.setTab)
  return (
    <footer className="site-foot">
      <div className="sf-grid">
        <div>
          <b>آزمایشگاه سیگنال و سیستم</b>
          <p>ابزاری تعاملی برای یادگیری سیگنال و سیستم؛ ساخته‌شده بر اساس جزوه‌ی درس.</p>
        </div>
        <div>
          <b>بخش‌ها</b>
          <ul>
            {TABS.map(t => (
              <li key={t.id}>
                <a
                  href={`#/${t.id}`}
                  onClick={e => {
                    e.preventDefault()
                    setTab(t.id)
                  }}
                >
                  {t.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <b>میان‌برها</b>
          <ul className="keys">
            <li>
              <kbd>Ctrl K</kbd> دستیار فارسی
            </li>
            <li>
              <kbd>0</kbd> صفحه‌ی اصلی
            </li>
            <li>
              <kbd>1</kbd>–<kbd>6</kbd> بخش‌ها
            </li>
            <li>
              <kbd>Ctrl ↵</kbd> اجرای کد
            </li>
          </ul>
        </div>
        <div>
          <b>فناوری</b>
          <p className="lt">React · three.js · Pyodide · WebAudio</p>
        </div>
      </div>
    </footer>
  )
}
