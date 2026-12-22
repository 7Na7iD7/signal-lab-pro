import HeroDemo from './HeroDemo.jsx'
import Reveal from './Reveal.jsx'

export default function Epicycles() {
  return (
    <section className="x-sec">
      <div className="x-wrap x-two">
        <Reveal className="x-head">
          <span className="x-eyebrow">چرخ‌های فوریه</span>
          <h2>دایره روی دایره، تا موج مربعی.</h2>
          <p>هر بردار چرخان یک هارمونیک است. نوک زنجیره، همان موجی را می‌کشد که در سمت دیگر می‌بینی.</p>
        </Reveal>
        <Reveal delay={0.12}>
          <HeroDemo />
        </Reveal>
      </div>
    </section>
  )
}
