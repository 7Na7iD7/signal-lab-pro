import { useEffect, useState } from 'react'
import { useLab, TABS } from '../store.js'
import { WAVES } from '../../engine/fourier/waves.js'
import { Icon } from '../../components/ui.jsx'
import { QUICK, MAP } from './content.js'
import Reveal, { Head, Counter } from './Reveal.jsx'

const STEPS = [
  { tab: 'signals', title: 'ورودی x(t)', text: 'سیگنال را بساز، جابه‌جا و مقیاس کن' },
  { tab: 'systems', title: 'سیستم', text: 'خطی بودن، علیت و پایداری را بیازما' },
  { tab: 'conv', title: 'کانولوشن', text: 'وارونه کن، بلغزان، جمع بزن' },
  { tab: 'fourier', title: 'سری فوریه', text: 'موج تناوبی را به هارمونیک‌ها بشکن' },
  { tab: 'ft', title: 'پاسخ فرکانسی', text: 'ضرب طیف‌ها به‌جای کانولوشن' },
  { tab: 'code', title: 'کد Python', text: 'همان محاسبه را خودت بنویس' }
]

export default function Pipeline() {
  const setTab = useLab(s => s.setTab)
  const [active, setActive] = useState(0)
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const id = setInterval(() => setActive(a => (a + 1) % STEPS.length), 1800)
    return () => clearInterval(id)
  }, [])
  const stats = [
    [TABS.length, 'آزمایشگاه'],
    [MAP.length, 'فصل جزوه'],
    [QUICK.length, 'مثال آماده'],
    [WAVES.filter(w => !w.custom).length, 'موج آماده در سری فوریه']
  ]
  return (
    <section className="x-sec alt">
      <div className="x-wrap">
        <Head
          eyebrow="مسیر یک سیگنال"
          title="از ورودی تا خروجی، مرحله به مرحله."
          text="روی هر مرحله بزن تا آزمایشگاهش باز شود."
        />
        <div className="x-pipe">
          {STEPS.map((s, i) => (
            <Reveal
              as="button"
              key={s.tab}
              delay={i * 0.07}
              className={`x-step${i === active ? ' on' : i < active ? ' done' : ''}`}
              onClick={() => setTab(s.tab)}
              onPointerEnter={() => setActive(i)}
            >
              <span>۰{(i + 1).toLocaleString('fa-IR')}</span>
              <Icon name={s.tab} size={22} />
              <b>{s.title}</b>
              <small>{s.text}</small>
            </Reveal>
          ))}
        </div>
        <div className="x-stats">
          {stats.map(([v, l]) => (
            <div key={l}>
              <Counter value={v} />
              <small>{l}</small>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
