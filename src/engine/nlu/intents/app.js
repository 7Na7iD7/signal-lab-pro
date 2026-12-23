import { has } from '../normalize.js'

export function helpAndTheme(t) {
  if (/^(کمک|راهنما|help)/.test(t)) {
    return {
      ok: true,
      patches: [],
      reply:
        'می‌توانم سیگنال بسازم، سیستم را بررسی کنم، مثال کانولوشن را باز کنم، موج فوریه با هارمونیک و فیلتر بسازم، تبدیل فوریه و نمونه‌برداری را نشان دهم و نمودار بلوکی بسازم. نمونه‌ها را در فهرست پایین ببین.'
    }
  }

  if (/تم\s*(روشن|سفید)|light/.test(t)) return { ok: true, patches: [{ theme: 'light' }], reply: 'تم روشن شد.' }
  if (/تم\s*(تاریک|شب)|dark/.test(t)) return { ok: true, patches: [{ theme: 'dark' }], reply: 'تم تاریک شد.' }
  return null
}
export function codeTab(t) {
  if (has(t, 'پایتون', 'python', 'متلب', 'matlab', 'کد نویسی', 'کامپایلر')) {
    return {
      ok: true,
      patches: [{ tab: 'code' }],
      reply:
        'به تب کد رفتم. Python واقعی با numpy و scipy و matplotlib اجرا می‌شود و نمودار دوبعدی و سه‌بعدی تعاملی می‌کشد.'
    }
  }
  return null
}
