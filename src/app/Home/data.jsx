import { useState } from 'react'
import { GUIDE } from '../guide.js'
import { Icon } from '../../components/ui.jsx'
import MiniPreview from '../MiniPreview.jsx'

export const CAT = { signals: 'زمان', systems: 'سیستم', conv: 'زمان', fourier: 'فرکانس', ft: 'فرکانس', blk: 'سیستم', phys: 'سیستم', cprop: 'زمان', code: 'کد' }

export const FILTERS = ['همه', 'زمان', 'فرکانس', 'سیستم', 'کد']

export const ORDER = {
  featured: ['fourier', 'conv', 'blk', 'ft', 'systems', 'signals', 'phys', 'cprop', 'code'],
  popular: ['signals', 'conv', 'fourier', 'systems', 'ft', 'cprop', 'phys', 'blk', 'code'],
  recent: ['cprop', 'phys', 'blk', 'ft', 'code', 'fourier', 'conv', 'systems', 'signals']
}

export const SORTS = [['featured', 'برگزیده'], ['popular', 'پرکاربرد'], ['recent', 'تازه']]

export const MARQUEE = ['سری فوریه', 'کانولوشن', 'پدیده‌ی گیبس', 'نایکوئیست', 'پاسخ پله', 'نمودار بلوکی', 'مکان هندسی ریشه‌ها', 'A/D و D/A', 'Python', 'WebGL', 'Three.js', 'KaTeX']

export const QCATS = ['همه', 'سیگنال', 'سیستم', 'کانولوشن', 'فوریه']

export const QUICK = [
  { c: 'سیگنال', q: 'سیگنال پله u(t-3) بساز', t: 'پله‌ی تأخیریافته' },
  { c: 'سیگنال', q: 'ضربه بساز', t: 'ضربه‌ی واحد' },
  { c: 'سیگنال', q: 'نمایی مختلط بساز', t: 'نمایی مختلط' },
  { c: 'سیگنال', q: 'سینوسی با فرکانس ۲ بساز', t: 'سینوسی' },
  { c: 'سیستم', q: 'سیستم y = 2*x(t-1) + 1 را بررسی کن', t: 'خطی هست؟' },
  { c: 'سیستم', q: 'سیستم y[n] = 2*x[n^2] را بررسی کن', t: 'حافظه و علیّت' },
  { c: 'سیستم', q: 'سیستم y = x(t)^2 را بررسی کن', t: 'غیرخطی' },
  { c: 'کانولوشن', q: 'کانولوشن مثال ۲ جزوه', t: 'کانولوشن قدم‌به‌قدم' },
  { c: 'کانولوشن', q: 'کانولوشن مثال ۱ جزوه', t: 'مثال ۱ جزوه' },
  { c: 'فوریه', q: 'موج مربعی با ۱۵ هارمونیک', t: 'گیبس را ببین' },
  { c: 'فوریه', q: 'موج دندانه‌ای با ۱۰ هارمونیک', t: 'موج دندانه‌ای' },
  { c: 'فوریه', q: 'موج مربعی با ۳ هارمونیک', t: 'فقط ۳ هارمونیک' }
]

// نقشه‌ی جزوه‌ی استاد ← آزمایشگاه‌ها
export const MAP = [
  { n: '۱', t: 'آشنایی با سیگنال و انواع آن', p: 'ص ۱ تا ۷', labs: [['signals', 'سیگنال‌ها']] },
  { n: '۲', t: 'سیستم، خواص و اتصال‌ها', p: 'ص ۷ تا ۱۱', labs: [['systems', 'سیستم‌ها'], ['phys', 'مدار و فنر'], ['blk', 'نمودار بلوکی']] },
  { n: '۳', t: 'پاسخ LTI با کانولوشن', p: 'ص ۱۱ تا ۲۰', labs: [['conv', 'کانولوشن'], ['cprop', 'خواص']] },
  { n: '۴', t: 'پاسخ با سری فوریه', p: 'ص ۲۰ تا ۲۳', labs: [['fourier', 'سری فوریه'], ['ft:euler', 'اویلر و ضرایب']] },
  { n: '۵', t: 'تبدیل فوریه و نمونه‌برداری', p: 'فهرست فصل‌ها', labs: [['ft:ft', 'تبدیل فوریه'], ['ft:samp', 'نمونه‌برداری'], ['ft:adc', 'A/D و D/A']] }
]

export const STEPS = [
  { t: 'یک آزمایش را انتخاب کن', d: 'از کتابخانه، بخشی از درس را باز کن: سیگنال، کانولوشن، فوریه، نمونه‌برداری یا نمودار بلوکی.' },
  { t: 'بکش و ببین', d: 'هر پارامتر را تغییر بده؛ نمودار، طیف و سطح سه‌بعدی همان لحظه و با حرکت نرم عوض می‌شوند.' },
  { t: 'بفرست یا ذخیره کن', d: 'پیوند تنظیمات را برای دیگران بفرست و نمودارها را به‌صورت PNG یا CSV ذخیره کن.' }
]

export function LabCard({ t, onGo }) {
  const [hot, setHot] = useState(false)
  const g = GUIDE[t.id]
  return (
    <button className="sh-card rv" onClick={() => onGo(t.id)} onPointerEnter={() => setHot(true)} onPointerLeave={() => setHot(false)} onFocus={() => setHot(true)} onBlur={() => setHot(false)}>
      <MiniPreview id={t.id} hot={hot} />
      <span className="sh-tag">{CAT[t.id]}</span>
      <span className="sh-key">{t.key}</span>
      <b>{g.title}</b>
      <p>{g.tagline}</p>
      <small><Icon name={t.id} size={14} /> {g.chapter}</small>
    </button>
  )
}
