import { Card, Badge } from '../../components/ui.jsx'
import { VERDICT } from './diagram.jsx'

export default function VerdictCard({ sum }) {
  return (
    <Card title="نتیجه" sub="آزمون عددی روی چندین ورودی تصادفی">
      <div className="verdict">
        {VERDICT.map(([k, yes, no]) => (
          <Badge key={k} ok={sum[k]}>
            {sum[k] ? yes : no}
          </Badge>
        ))}
        {sum.lti && <span className="badge info">LTI — با پاسخ ضربه کامل توصیف می‌شود</span>}
      </div>
      <p className="note mt">
        {sum.lti
          ? 'خطی و تغییرناپذیر با زمان است؛ پس خروجی برابر کانولوشن ورودی با پاسخ ضربه است. در بخش کانولوشن و سری فوریه ادامه بده.'
          : !sum.linear
            ? 'اصل جمع آثار برقرار نیست؛ پس نمی‌توان با پاسخ ضربه سیستم را توصیف کرد.'
            : 'خطی است ولی تغییرناپذیر با زمان نیست؛ پاسخ ضربه به لحظه‌ی اعمال ضربه وابسته است.'}
      </p>
    </Card>
  )
}
