import { useLab } from '../store.js'
import HeroDemo from './HeroDemo.jsx'
import LabIndex from './LabIndex.jsx'
import Chapters from './Chapters.jsx'

export default function Home() {
  const setTab = useLab(s => s.setTab)
  return (
    <div className="hm">
      <section className="hm-hero">
        <div>
          <h2>سیگنال را تغییر دهید و نتیجه را همان لحظه ببینید</h2>
          <p>آزمایشگاه تعاملی درس سیگنال و سیستم، از کانولوشن تا تبدیل فوریه.</p>
          <button className="btn primary" onClick={() => setTab('signals')}>شروع از سیگنال‌ها</button>
        </div>
        <HeroDemo />
      </section>
      <LabIndex onOpen={setTab} />
      <Chapters />
    </div>
  )
}
